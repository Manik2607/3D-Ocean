"""
Download Real CMEMS Global Ocean Physics Model Data (Whole World Globe).

Downloads the actual CMEMS reanalysis data for the ENTIRE GLOBE to replace
the synthetically-generated global model file. This eliminates the visible
color seam between real Indian Ocean data and fake mathematical approximations.

Usage:
    python download_global_model.py

Prerequisites:
    pip install copernicusmarine
    # Then authenticate with: copernicusmarine login
    # (requires free Copernicus Marine account: https://marine.copernicus.eu)
"""

import os
import sys

# Ensure UTF-8 output encoding across Windows & Linux
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

try:
    import copernicusmarine
except ImportError:
    print("Error: 'copernicusmarine' package not installed.")
    print("Run: pip install copernicusmarine")
    print("Then authenticate: copernicusmarine login")
    sys.exit(1)

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.path.join(SCRIPT_DIR, "data", "model")
OUTPUT_FILENAME = "cmems_global_ocean_2026_06.nc"
OUTPUT_PATH = os.path.join(OUTPUT_DIR, OUTPUT_FILENAME)

# CMEMS Global Ocean Physics Reanalysis dataset
# This is the actual 1/12-degree global model used by Copernicus Marine
DATASET_ID = "cmems_mod_glo_phy_my_0.083deg_P1D-m"

# Physical variables: temperature, salinity, eastward/northward currents
VARIABLES = ["thetao", "so", "uo", "vo"]

# Full global bounding box
MIN_LON = -180.0
MAX_LON = 180.0
MIN_LAT = -80.0
MAX_LAT = 90.0

# Depth range: surface to ~1062m (standard CMEMS levels)
MIN_DEPTH = 0.494
MAX_DEPTH = 1062.44

# Time range: June 2026 (23 days matching existing data)
START_DATETIME = "2026-06-01T00:00:00"
END_DATETIME = "2026-06-23T23:59:59"


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Back up existing synthetic file if present
    if os.path.exists(OUTPUT_PATH):
        backup_path = OUTPUT_PATH + ".synthetic_backup"
        if not os.path.exists(backup_path):
            print(f"Backing up existing synthetic file to: {backup_path}")
            os.rename(OUTPUT_PATH, backup_path)
        else:
            print(f"Removing existing synthetic file: {OUTPUT_PATH}")
            os.remove(OUTPUT_PATH)

    print("=" * 70)
    print("DOWNLOADING REAL CMEMS GLOBAL OCEAN PHYSICS DATA")
    print("=" * 70)
    print(f"Dataset ID:   {DATASET_ID}")
    print(f"Variables:    {', '.join(VARIABLES)}")
    print(f"Bounding Box: [{MIN_LON} to {MAX_LON} Lon, {MIN_LAT} to {MAX_LAT} Lat]")
    print(f"Depth Range:  {MIN_DEPTH}m to {MAX_DEPTH}m")
    print(f"Time Window:  {START_DATETIME} to {END_DATETIME}")
    print(f"Output:       {OUTPUT_PATH}")
    print("=" * 70)
    print()
    print("This download may take 30-60 minutes depending on your connection.")
    print("The file will be ~2-5 GB for global 1/12-degree resolution.")
    print()

    try:
        copernicusmarine.subset(
            dataset_id=DATASET_ID,
            variables=VARIABLES,
            minimum_longitude=MIN_LON,
            maximum_longitude=MAX_LON,
            minimum_latitude=MIN_LAT,
            maximum_latitude=MAX_LAT,
            start_datetime=START_DATETIME,
            end_datetime=END_DATETIME,
            minimum_depth=MIN_DEPTH,
            maximum_depth=MAX_DEPTH,
            output_directory=OUTPUT_DIR,
            output_filename=OUTPUT_FILENAME,
            netcdf_compression_level=4,
        )

        if os.path.exists(OUTPUT_PATH):
            size_mb = os.path.getsize(OUTPUT_PATH) / (1024 * 1024)
            print()
            print("=" * 70)
            print(f"SUCCESS: Real global CMEMS data downloaded!")
            print(f"File: {OUTPUT_PATH}")
            print(f"Size: {size_mb:.2f} MB")
            print()
            print("The color seam issue is now fixed - all data is real CMEMS data.")
            print("Restart the backend server to load the new dataset.")
            print("=" * 70)
        else:
            print("ERROR: Download completed but output file not found!")
            sys.exit(1)

    except Exception as e:
        print(f"\nERROR during download: {e}")
        print()
        print("Common fixes:")
        print("  1. Run 'copernicusmarine login' to authenticate first")
        print("  2. Create a free account at https://marine.copernicus.eu")
        print("  3. Check your internet connection")
        print()
        print("Alternative: Use the downsampled approach with generate_global_from_real.py")
        sys.exit(1)


if __name__ == "__main__":
    main()
