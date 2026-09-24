"""
Download CMEMS Global Numerical Ocean Model Fields (Global & Regional Support).

SIH 2026 - Problem Statement #26067
Downloads high-resolution 3D physical ocean fields (Sea Water Potential Temperature,
Salinity, Eastward/Northward Current Velocities) from the Copernicus Marine Service (CMEMS).
Supports downloading the WHOLE WORLD GLOBE or specific regional ocean basins.

Usage Examples:
    # 1. Download global ocean model data for June 2026:
    python download_model.py --global

    # 2. Download Indian Ocean model data (default basin):
    python download_model.py --region indian

    # 3. Download North Atlantic basin:
    python download_model.py --region north_atlantic

    # 4. Download Pacific basin:
    python download_model.py --region pacific

    # 5. Specify custom time or depth range:
    python download_model.py --region global --start-year 2026 --start-month 6 --end-year 2026 --end-month 6 --max-depth 200
"""

import os
import sys
import argparse
from datetime import datetime
from calendar import monthrange
from concurrent.futures import ThreadPoolExecutor, as_completed

# Ensure UTF-8 output encoding across Windows & Linux
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

try:
    import copernicusmarine
except ImportError:
    print("Error: 'copernicusmarine' package not installed. Run: pip install copernicusmarine")
    sys.exit(1)

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUTPUT_DIR = os.path.join(SCRIPT_DIR, "data", "model")
DEFAULT_DATASET_ID = "cmems_mod_glo_phy_my_0.083deg_P1D-m"

# Standard Regional Bounding Boxes [min_lon, min_lat, max_lon, max_lat]
REGIONS = {
    "global": [-180.0, -80.0, 180.0, 90.0],
    "indian": [20.0, -40.0, 120.0, 30.0],
    "arabian_sea": [45.0, 0.0, 78.0, 28.0],
    "bay_of_bengal": [78.0, 0.0, 100.0, 25.0],
    "atlantic": [-80.0, -50.0, 20.0, 65.0],
    "north_atlantic": [-80.0, 10.0, 0.0, 65.0],
    "south_atlantic": [-65.0, -55.0, 20.0, 10.0],
    "pacific": [120.0, -55.0, 280.0, 60.0],
    "mediterranean": [-6.0, 30.0, 36.0, 46.0],
    "southern": [-180.0, -80.0, 180.0, -45.0],
    "arctic": [-180.0, 65.0, 180.0, 90.0],
}


def download_one_month(
    dataset_id: str,
    variables: list,
    min_lon: float,
    max_lon: float,
    min_lat: float,
    max_lat: float,
    min_depth: float,
    max_depth: float,
    year: int,
    month: int,
    region_tag: str,
    output_dir: str,
    index: int,
    total_months: int,
) -> tuple:
    """Subsets and downloads model NetCDF for a single calendar month."""
    month_name = datetime(year, month, 1).strftime("%B")
    last_day = monthrange(year, month)[1]
    start_date = f"{year}-{month:02d}-01T00:00:00"

    # End date handling
    if year == 2026 and month == 6:
        end_date = "2026-06-23T23:59:59"
    else:
        end_date = f"{year}-{month:02d}-{last_day:02d}T23:59:59"

    output_filename = f"cmems_{region_tag}_{year}_{month:02d}.nc"
    output_path = os.path.join(output_dir, output_filename)

    # Skip if valid existing file already on disk
    if os.path.exists(output_path) and os.path.getsize(output_path) > 10 * 1024 * 1024:
        size_mb = os.path.getsize(output_path) / (1024 * 1024)
        return (index, month_name, "EXISTING", f"{size_mb:.2f} MB", output_filename)

    print(f"\n[START {index}/{total_months}] {month_name} {year} ({region_tag.upper()})")
    print(f"  Time Window:  {start_date} -> {end_date}")
    print(f"  Bounding Box: Lon [{min_lon}..{max_lon}], Lat [{min_lat}..{max_lat}]")
    print(f"  Depth Range:  {min_depth:.1f}m to {max_depth:.1f}m")
    print(f"  Variables:    {', '.join(variables)}")
    print(f"  Output:       {output_filename}")

    try:
        copernicusmarine.subset(
            dataset_id=dataset_id,
            variables=variables,
            minimum_longitude=min_lon,
            maximum_longitude=max_lon,
            minimum_latitude=min_lat,
            maximum_latitude=max_lat,
            start_datetime=start_date,
            end_datetime=end_date,
            minimum_depth=min_depth,
            maximum_depth=max_depth,
            output_directory=output_dir,
            output_filename=output_filename,
            netcdf_compression_level=4,
        )

        if os.path.exists(output_path):
            size_mb = os.path.getsize(output_path) / (1024 * 1024)
            return (index, month_name, "SUCCESS", f"{size_mb:.2f} MB", output_filename)
        else:
            return (index, month_name, "FAILED", "File not produced", output_filename)

    except Exception as e:
        return (index, month_name, "FAILED", str(e), output_filename)


def main():
    parser = argparse.ArgumentParser(
        description="Download CMEMS Global Ocean Physics Numerical Model Data (Whole World & Regional)."
    )
    parser.add_argument(
        "--global",
        dest="is_global",
        action="store_true",
        help="Download global ocean model fields (entire world globe).",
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
        "--dataset-id",
        type=str,
        default=DEFAULT_DATASET_ID,
        help=f"CMEMS Dataset ID (default: {DEFAULT_DATASET_ID}).",
    )
    parser.add_argument(
        "--variables",
        nargs="+",
        default=["thetao", "so", "uo", "vo"],
        help="Physical variables (default: thetao so uo vo).",
    )
    parser.add_argument(
        "--start-year",
        type=int,
        default=2026,
        help="Start year (default: 2026).",
    )
    parser.add_argument(
        "--start-month",
        type=int,
        default=6,
        help="Start month 1-12 (default: 6).",
    )
    parser.add_argument(
        "--end-year",
        type=int,
        default=2026,
        help="End year (default: 2026).",
    )
    parser.add_argument(
        "--end-month",
        type=int,
        default=6,
        help="End month 1-12 (default: 6).",
    )
    parser.add_argument(
        "--min-depth",
        type=float,
        default=0.494,
        help="Minimum depth in meters (default: 0.494m).",
    )
    parser.add_argument(
        "--max-depth",
        type=float,
        default=1062.44,
        help="Maximum depth in meters (default: 1062.44m).",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=2,
        help="Number of simultaneous monthly downloads (default: 2).",
    )
    parser.add_argument(
        "--output-dir",
        type=str,
        default=DEFAULT_OUTPUT_DIR,
        help="Target output directory for NetCDF files.",
    )

    args = parser.parse_args()

    region = "global" if args.is_global else args.region
    os.makedirs(args.output_dir, exist_ok=True)

    # Resolve bounding box
    if args.bbox:
        min_lon, min_lat, max_lon, max_lat = args.bbox
        region_tag = "custom"
    else:
        min_lon, min_lat, max_lon, max_lat = REGIONS[region.lower()]
        region_tag = f"{region}_ocean" if not region.endswith("ocean") else region

    # Build month list
    months = []
    y, m = args.start_year, args.start_month
    while (y < args.end_year) or (y == args.end_year and m <= args.end_month):
        months.append((y, m))
        m += 1
        if m > 12:
            m = 1
            y += 1

    print("=" * 70)
    print(f"CMEMS OCEAN MODEL DOWNLOAD: Region='{region.upper()}'")
    print(f"Bounding Box: [{min_lon}..{max_lon} Lon, {min_lat}..{max_lat} Lat]")
    print(f"Months:       {len(months)} monthly datasets")
    print(f"Variables:    {', '.join(args.variables)}")
    print(f"Depth Range:  {args.min_depth}m - {args.max_depth}m")
    print(f"Output Dir:   {args.output_dir}")
    print("=" * 70)

    results = []
    with ThreadPoolExecutor(max_workers=args.workers) as executor:
        futures = {
            executor.submit(
                download_one_month,
                args.dataset_id,
                args.variables,
                min_lon,
                max_lon,
                min_lat,
                max_lat,
                args.min_depth,
                args.max_depth,
                yr,
                mo,
                region_tag,
                args.output_dir,
                idx + 1,
                len(months),
            ): (yr, mo)
            for idx, (yr, mo) in enumerate(months)
        }

        for future in as_completed(futures):
            res = future.result()
            results.append(res)
            idx, mname, status, detail, fname = res
            status_symbol = "OK" if status in ("SUCCESS", "EXISTING") else "FAIL"
            print(f"[{status_symbol}] Month {idx}: {mname} -> {status} ({detail}) - {fname}")

    print("\n" + "=" * 70)
    print("MODEL DOWNLOAD COMPLETE")
    for idx, mname, status, detail, fname in sorted(results, key=lambda x: x[0]):
        print(f"  Month {idx:02d} ({mname}): {status.ljust(8)} - {detail}")
    print("=" * 70)


if __name__ == "__main__":
    main()