"""
Download Autonomous Underwater Gliders Data (Global & Regional Support).

SIH 2026 - Problem Statement #26067
Supports downloading underwater glider trajectory and CTD + DOXY vertical profiles
for the ENTIRE WORLD GLOBE (Atlantic, Pacific, Indian, and Mediterranean oceans)
or specific regional basins from the International OceanGliders / EGO GDAC.

Usage Examples:
    # 1. Download global gliders (whole world) for testing:
    python download_glider.py --global --limit 30

    # 2. Download global gliders for 2024-2026:
    python download_glider.py --global

    # 3. Download Atlantic Ocean gliders:
    python download_glider.py --ocean A --limit 50

    # 4. Download Mediterranean Sea gliders:
    python download_glider.py --region mediterranean --limit 50

    # 5. Download Indian Ocean gliders:
    python download_glider.py --region indian
"""

import os
import sys
import ftplib
import argparse
import requests
import pandas as pd
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor, as_completed

# Ensure UTF-8 output encoding across Windows & Linux
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

FTP_HOST = "ftp.ifremer.fr"
FTP_ROOT = "/ifremer/glider/v2"
HTTP_MIRROR = "https://data-argo.ifremer.fr/dac"  # fallback or direct HTTP

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUTPUT_DIR = os.path.join(SCRIPT_DIR, "data", "glider")
INDEX_FILE = os.path.join(SCRIPT_DIR, "glider_prof_index.txt")

REGIONS = {
    "global": [-180.0, -90.0, 180.0, 90.0],
    "indian": [20.0, -45.0, 120.0, 30.0],
    "atlantic": [-80.0, -50.0, 20.0, 65.0],
    "pacific": [120.0, -55.0, 290.0, 60.0],
    "mediterranean": [-6.0, 30.0, 36.0, 46.0],
    "southern": [-180.0, -85.0, 180.0, -50.0],
    "arctic": [-180.0, 65.0, 180.0, 90.0],
}


def ensure_glider_index(index_path: str) -> str:
    """Ensures glider_prof_index.txt is present, downloading from Ifremer FTP if needed."""
    if os.path.exists(index_path) and os.path.getsize(index_path) > 10 * 1024 * 1024:
        print(f"Glider global index present: {index_path} ({os.path.getsize(index_path) / 1024 / 1024:.1f} MB)")
        return index_path

    print("=" * 70)
    print(f"DOWNLOADING GLIDER GDAC PROFILE INDEX FROM {FTP_HOST}...")
    print("=" * 70)

    try:
        ftp = ftplib.FTP(FTP_HOST, timeout=120)
        ftp.login()
        ftp.cwd(FTP_ROOT)
        ftp.set_pasv(True)
        with open(index_path, "wb") as f:
            ftp.retrbinary("RETR glider_prof_index.txt", f.write, blocksize=1024 * 1024)
        ftp.quit()
        print(f"Glider index downloaded: {index_path} ({os.path.getsize(index_path) / 1024 / 1024:.1f} MB)")
    except Exception as e:
        print(f"FTP download error: {e}. Trying HTTP mirror...")
        url = "https://data-argo.ifremer.fr/glider_prof_index.txt"
        with requests.get(url, stream=True, timeout=120) as r:
            r.raise_for_status()
            with open(index_path, "wb") as f:
                for chunk in r.iter_content(chunk_size=1024 * 1024):
                    if chunk:
                        f.write(chunk)
        print("Glider index downloaded via HTTP mirror.")

    return index_path


def read_and_filter_gliders(
    index_path: str,
    region_name: str = "global",
    bbox: list = None,
    ocean: str = "all",
    year: int = None,
) -> pd.DataFrame:
    """Reads and filters glider profiles by geographic region, ocean basin, and year."""
    print("=" * 70)
    print(f"FILTERING GLIDER INDEX: Region='{region_name.upper()}', Ocean='{ocean.upper()}', Year={year or 'All'}")
    print("=" * 70)

    if bbox:
        min_lon, min_lat, max_lon, max_lat = bbox
    elif region_name.lower() in REGIONS:
        min_lon, min_lat, max_lon, max_lat = REGIONS[region_name.lower()]
    else:
        min_lon, min_lat, max_lon, max_lat = REGIONS["global"]

    rows = []
    with open(index_path, "r", encoding="utf-8", errors="replace") as f:
        for line in f:
            if line.startswith("#") or not line.strip():
                continue

            parts = line.strip().split(",")
            if parts[0] == "file" or len(parts) < 9:
                continue

            file_path = parts[0]
            wmo = parts[1]
            date_str = parts[2]

            try:
                lat = float(parts[3])
                lon = float(parts[4])
                p_max = float(parts[5]) if parts[5] else None
                n_levels = int(parts[6]) if parts[6] else None
                param = parts[7]
                oc = parts[8]

                # Year filter
                if year:
                    y_val = int(date_str[:4])
                    if y_val != year:
                        continue

                # Ocean filter (A=Atlantic, P=Pacific, I=Indian)
                if ocean and ocean.upper() != "ALL":
                    if oc.upper() != ocean.upper():
                        continue

                # Region bounding box filter
                if region_name.lower() != "global":
                    if not (min_lat <= lat <= max_lat and min_lon <= lon <= max_lon):
                        continue

                rows.append({
                    "file": file_path,
                    "wmo": wmo,
                    "date": date_str,
                    "latitude": lat,
                    "longitude": lon,
                    "pressure_max": p_max,
                    "n_levels": n_levels,
                    "parameter": param,
                    "ocean": oc,
                })
            except Exception:
                continue

    df = pd.DataFrame(rows)
    print(f"Matching Glider Profiles: {len(df)}")
    if not df.empty:
        print(f"Unique Gliders (WMO):   {df['wmo'].nunique()}")
        print("Breakdown by Ocean Basin:")
        for o, count in df["ocean"].value_counts().items():
            print(f"  - Ocean '{o}': {count} profiles across {df[df['ocean'] == o]['wmo'].nunique()} gliders")

    return df


def download_single_glider_file(rel_path: str, output_dir: str, wmo: str) -> dict:
    """Downloads an individual glider NetCDF profile via FTP or HTTP."""
    clean_wmo = str(wmo).replace("R", "")
    wmo_dir = os.path.join(output_dir, clean_wmo)
    os.makedirs(wmo_dir, exist_ok=True)

    filename = os.path.basename(rel_path)
    local_path = os.path.join(wmo_dir, filename)

    if os.path.exists(local_path) and os.path.getsize(local_path) > 1024:
        return {"status": "exists", "filename": filename}

    # Normalize relative path for FTP
    ftp_path = rel_path if rel_path.startswith("/") else f"/{rel_path}"

    try:
        ftp = ftplib.FTP(FTP_HOST, timeout=60)
        ftp.login()
        ftp.cwd(FTP_ROOT)
        ftp.set_pasv(True)

        with open(local_path, "wb") as f:
            ftp.retrbinary(f"RETR {ftp_path.lstrip('/')}", f.write)
        ftp.quit()
        return {"status": "downloaded", "filename": filename}
    except Exception as e:
        # Fallback to HTTP download
        try:
            http_url = f"https://data-argo.ifremer.fr/glider{ftp_path}"
            r = requests.get(http_url, stream=True, timeout=60)
            if r.status_code == 200:
                with open(local_path, "wb") as f:
                    for chunk in r.iter_content(chunk_size=256 * 1024):
                        if chunk:
                            f.write(chunk)
                return {"status": "downloaded", "filename": filename}
        except Exception:
            pass

        if os.path.exists(local_path):
            try:
                os.remove(local_path)
            except Exception:
                pass
        return {"status": "failed", "filename": filename, "error": str(e)}


def download_gliders_parallel(df: pd.DataFrame, output_dir: str, max_workers: int = 8, limit: int = None):
    """Downloads glider NetCDFs in parallel."""
    download_df = df.head(limit) if limit and limit > 0 else df
    total = len(download_df)

    print("\n" + "=" * 70)
    print(f"DOWNLOADING {total} GLIDER PROFILES (Workers: {max_workers})...")
    print(f"Target Directory: {output_dir}")
    print("=" * 70)

    downloaded = 0
    already_exists = 0
    failed = 0

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {
            executor.submit(download_single_glider_file, row["file"], output_dir, row["wmo"]): row["file"]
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
    print("GLIDER DOWNLOAD RUN COMPLETE")
    print(f"  Downloaded:      {downloaded}")
    print(f"  Already existed: {already_exists}")
    print(f"  Failed:          {failed}")
    print(f"  Total processed: {total}")
    print("=" * 70)


def main():
    parser = argparse.ArgumentParser(
        description="Download Autonomous Underwater Gliders Data (Global & Regional)."
    )
    parser.add_argument(
        "--global",
        dest="is_global",
        action="store_true",
        help="Download global gliders (entire world globe).",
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
        "--ocean",
        type=str,
        default="all",
        choices=["all", "A", "P", "I"],
        help="Ocean code (A=Atlantic, P=Pacific, I=Indian, all=Global).",
    )
    parser.add_argument(
        "--year",
        type=int,
        default=None,
        help="Year of glider mission (e.g. 2026, 2025, or omit for active).",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Maximum profiles to download (e.g. 30 for quick testing).",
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
        help="Output directory for glider NetCDFs.",
    )

    args = parser.parse_args()

    region = "global" if args.is_global else args.region
    os.makedirs(args.output_dir, exist_ok=True)

    # 1. Ensure index
    idx_path = ensure_glider_index(INDEX_FILE)

    # 2. Filter index
    filtered_df = read_and_filter_gliders(
        idx_path,
        region_name=region,
        bbox=args.bbox,
        ocean=args.ocean,
        year=args.year,
    )

    if filtered_df.empty:
        print("No glider profiles match the specified filters.")
        return

    # 3. Save matching index CSV
    idx_name = f"glider_{region}_{args.ocean}_{args.year or 'all'}_index.csv"
    csv_out = os.path.join(args.output_dir, idx_name)
    filtered_df.to_csv(csv_out, index=False)
    print(f"\nSaved matching glider index: {csv_out} ({len(filtered_df)} profiles)")

    # 4. Download profiles
    download_gliders_parallel(
        filtered_df,
        output_dir=args.output_dir,
        max_workers=args.workers,
        limit=args.limit,
    )


if __name__ == "__main__":
    main()