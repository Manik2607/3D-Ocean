"""
Download Argo Float NetCDF Profiles (Global & Regional Support).

SIH 2026 - Problem Statement #26067
Supports downloading Argo float profiles for the ENTIRE WORLD GLOBE (Pacific,
Atlantic, Indian, Southern, and Arctic oceans) or specific regions (Indian Ocean,
North Atlantic, Pacific Basin, etc.) across all Data Assembly Centers (DACs):
INCOIS, AOML, Coriolis, CSIRO, BODC, JMA, KMA, MEDS, etc.

Usage Examples:
    # 1. Download global profiles (whole world) for testing:
    python download_argo.py --global --limit 30

    # 2. Download global profiles for 2026:
    python download_argo.py --global

    # 3. Download Indian Ocean basin (INCOIS or all DACs):
    python download_argo.py --region indian --dac all

    # 4. Download Atlantic Ocean:
    python download_argo.py --region atlantic --limit 50

    # 5. Download Pacific Ocean:
    python download_argo.py --region pacific --limit 50
"""

import os
import sys
import gzip
import shutil
import argparse
import requests
import pandas as pd
from concurrent.futures import ThreadPoolExecutor, as_completed

# Ensure UTF-8 output encoding across Windows cmd/PowerShell & Linux
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

INDEX_URL = "https://data-argo.ifremer.fr/ar_index_global_prof.txt.gz"
BASE_URL = "https://data-argo.ifremer.fr/dac/"
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUTPUT_DIR = os.path.join(SCRIPT_DIR, "data", "argo")

# Standard Ocean Basin Bounding Boxes [min_lon, min_lat, max_lon, max_lat]
REGIONS = {
    "global": [-180.0, -90.0, 180.0, 90.0],
    "indian": [20.0, -45.0, 120.0, 30.0],
    "arabian_sea": [45.0, 0.0, 78.0, 28.0],
    "bay_of_bengal": [78.0, 0.0, 100.0, 25.0],
    "atlantic": [-80.0, -50.0, 20.0, 65.0],
    "north_atlantic": [-80.0, 10.0, 0.0, 65.0],
    "south_atlantic": [-65.0, -55.0, 20.0, 10.0],
    "pacific": [120.0, -55.0, 290.0, 60.0],
    "southern": [-180.0, -85.0, 180.0, -50.0],
    "arctic": [-180.0, 65.0, 180.0, 90.0],
    "mediterranean": [-6.0, 30.0, 36.0, 46.0],
}


def download_index(output_dir: str) -> str:
    """Ensures global Argo profile index is downloaded and decompressed."""
    index_gz = os.path.join(output_dir, "ar_index_global_prof.txt.gz")
    index_txt = os.path.join(output_dir, "ar_index_global_prof.txt")

    if os.path.exists(index_txt) and os.path.getsize(index_txt) > 50 * 1024 * 1024:
        print(f"Global Argo index already present: {index_txt} ({os.path.getsize(index_txt) / 1024 / 1024:.1f} MB)")
        return index_txt

    print("=" * 70)
    print("DOWNLOADING GLOBAL ARGO PROFILE INDEX FROM IFREMER GDAC...")
    print(f"URL: {INDEX_URL}")
    print("=" * 70)

    os.makedirs(output_dir, exist_ok=True)

    with requests.get(INDEX_URL, stream=True, timeout=120) as r:
        r.raise_for_status()
        with open(index_gz, "wb") as f:
            for chunk in r.iter_content(chunk_size=1024 * 1024):
                if chunk:
                    f.write(chunk)

    print("Index archive downloaded. Decompressing gz archive...")
    with gzip.open(index_gz, "rb") as f_in, open(index_txt, "wb") as f_out:
        shutil.copyfileobj(f_in, f_out)

    print(f"Index ready: {index_txt} ({os.path.getsize(index_txt) / 1024 / 1024:.1f} MB)")
    return index_txt


def read_and_filter_index(
    index_txt: str,
    region_name: str = "global",
    bbox: list = None,
    year: int = 2026,
    dac: str = "all",
) -> pd.DataFrame:
    """Filters global index by geographic bounding box, year, and DAC."""
    print("=" * 70)
    print(f"FILTERING GLOBAL ARGO INDEX: Region='{region_name.upper()}', Year={year}, DAC='{dac.upper()}'")
    print("=" * 70)

    # Resolve bounding box
    if bbox:
        min_lon, min_lat, max_lon, max_lat = bbox
    elif region_name.lower() in REGIONS:
        min_lon, min_lat, max_lon, max_lat = REGIONS[region_name.lower()]
    else:
        min_lon, min_lat, max_lon, max_lat = REGIONS["global"]

    chunks = []
    chunksize = 250000
    year_str = str(year) if year else None

    # Stream read with chunking for memory efficiency
    for chunk in pd.read_csv(
        index_txt,
        comment="#",
        chunksize=chunksize,
        dtype={"profiler_type": str, "institution": str},
    ):
        # 1. Year filter
        if year_str:
            chunk = chunk[chunk["date"].astype(str).str.startswith(year_str)]
            if chunk.empty:
                continue

        # 2. Bounding Box filter (handle wrap around for Pacific 120 to 290)
        if region_name.lower() != "global":
            if max_lon > 180.0:  # Pacific cross-antimeridian wrap
                chunk = chunk[
                    (chunk["latitude"] >= min_lat)
                    & (chunk["latitude"] <= max_lat)
                    & ((chunk["longitude"] >= min_lon) | (chunk["longitude"] <= (max_lon - 360.0)))
                ]
            else:
                chunk = chunk[
                    (chunk["latitude"] >= min_lat)
                    & (chunk["latitude"] <= max_lat)
                    & (chunk["longitude"] >= min_lon)
                    & (chunk["longitude"] <= max_lon)
                ]
            if chunk.empty:
                continue

        # 3. DAC filter
        if dac and dac.lower() != "all":
            chunk = chunk[chunk["file"].str.lower().str.startswith(f"{dac.lower()}/")]
            if chunk.empty:
                continue

        chunks.append(chunk)

    if not chunks:
        print("No matching profiles found with given filters.")
        return pd.DataFrame()

    filtered = pd.concat(chunks, ignore_index=True)
    print(f"Profiles matching filters: {len(filtered)}")

    if "ocean" in filtered.columns:
        print("Breakdown by Ocean Basin:")
        for o, count in filtered["ocean"].value_counts().items():
            print(f"  - Ocean '{o}': {count} profiles")

    return filtered


def download_single_profile(relative_path: str, output_dir: str) -> dict:
    """Downloads an individual profile NetCDF from Coriolis GDAC."""
    url = BASE_URL + relative_path
    filename = os.path.basename(relative_path)
    local_path = os.path.join(output_dir, filename)

    if os.path.exists(local_path) and os.path.getsize(local_path) > 1024:
        return {"status": "exists", "filename": filename}

    try:
        r = requests.get(url, stream=True, timeout=90)
        r.raise_for_status()
        with open(local_path, "wb") as f:
            for chunk in r.iter_content(chunk_size=512 * 1024):
                if chunk:
                    f.write(chunk)
        return {"status": "downloaded", "filename": filename}
    except Exception as e:
        if os.path.exists(local_path):
            try:
                os.remove(local_path)
            except Exception:
                pass
        return {"status": "failed", "filename": filename, "error": str(e)}


def download_profiles_parallel(df: pd.DataFrame, output_dir: str, max_workers: int = 8, limit: int = None):
    """Downloads profiles in parallel using thread pool."""
    if limit and limit > 0:
        download_df = df.head(limit)
    else:
        download_df = df

    total = len(download_df)
    print("\n" + "=" * 70)
    print(f"DOWNLOADING {total} ARGO PROFILES (Workers: {max_workers})...")
    print(f"Target Directory: {output_dir}")
    print("=" * 70)

    downloaded = 0
    already_exists = 0
    failed = 0

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {
            executor.submit(download_single_profile, row["file"], output_dir): row["file"]
            for _, row in download_df.iterrows()
        }

        completed = 0
        for future in as_completed(futures):
            completed += 1
            res = future.result()
            st = res.get("status")
            fn = res.get("filename")

            if st == "downloaded":
                downloaded += 1
                if completed % 10 == 0 or completed == total:
                    print(f"[{completed}/{total}] Downloaded: {fn}")
            elif st == "exists":
                already_exists += 1
            else:
                failed += 1
                print(f"[{completed}/{total}] FAILED: {fn} - {res.get('error')}")

    print("\n" + "=" * 70)
    print("ARGO DOWNLOAD RUN COMPLETE")
    print(f"  Downloaded:      {downloaded}")
    print(f"  Already existed: {already_exists}")
    print(f"  Failed:          {failed}")
    print(f"  Total processed: {total}")
    print("=" * 70)


def main():
    parser = argparse.ArgumentParser(
        description="Download Argo Profiling Floats Data (Global & Regional, All DACs)."
    )
    parser.add_argument(
        "--global",
        dest="is_global",
        action="store_true",
        help="Download global Argo profiles (entire world globe).",
    )
    parser.add_argument(
        "--region",
        type=str,
        default="global",
        choices=list(REGIONS.keys()),
        help="Ocean basin region (default: global).",
    )
    parser.add_argument(
        "--bbox",
        nargs=4,
        type=float,
        metavar=("MIN_LON", "MIN_LAT", "MAX_LON", "MAX_LAT"),
        help="Custom bounding box coordinates.",
    )
    parser.add_argument(
        "--dac",
        type=str,
        default="all",
        help="Filter by DAC (e.g. incois, aoml, coriolis, csiro, or 'all').",
    )
    parser.add_argument(
        "--year",
        type=int,
        default=2026,
        help="Year of observation profiles (default: 2026).",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Maximum profiles to download (e.g. 50 for quick testing).",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=8,
        help="Parallel download worker threads (default: 8).",
    )
    parser.add_argument(
        "--output-dir",
        type=str,
        default=DEFAULT_OUTPUT_DIR,
        help="Output directory for NetCDF files and index.",
    )

    args = parser.parse_args()

    region = "global" if args.is_global else args.region
    os.makedirs(args.output_dir, exist_ok=True)

    # 1. Download global index
    index_file = download_index(args.output_dir)

    # 2. Filter index
    filtered_df = read_and_filter_index(
        index_file,
        region_name=region,
        bbox=args.bbox,
        year=args.year,
        dac=args.dac,
    )

    if filtered_df.empty:
        print("No profiles match the requested query.")
        return

    # 3. Save filtered index CSV
    idx_name = f"argo_{region}_{args.year if args.year else 'all'}_index.csv"
    csv_out = os.path.join(args.output_dir, idx_name)
    filtered_df.to_csv(csv_out, index=False)
    print(f"\nFiltered index saved: {csv_out} ({len(filtered_df)} profiles)")

    # 4. Download profiles
    download_profiles_parallel(
        filtered_df,
        output_dir=args.output_dir,
        max_workers=args.workers,
        limit=args.limit,
    )


if __name__ == "__main__":
    main()