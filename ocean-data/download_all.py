"""
Master Ocean Data Downloader (Argo Floats, Underwater Gliders & CMEMS Model).

SIH 2026 - Problem Statement #26067
Unified CLI tool enabling anyone to download comprehensive oceanographic datasets
for the ENTIRE WORLD GLOBE or specific ocean basins with a single command.

Usage Examples:
    # 1. Quick test download for the entire world (30 profiles each):
    python download_all.py --global --limit 30

    # 2. Full global dataset download:
    python download_all.py --global

    # 3. Download Indian Ocean basin only:
    python download_all.py --region indian --limit 50

    # 4. Download only in-situ observations (Argo floats + Gliders) worldwide:
    python download_all.py --global --skip-model --limit 50
"""

import os
import sys
import argparse
import subprocess

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PYTHON_EXE = sys.executable


def run_step(step_name: str, cmd_args: list):
    print("\n" + "=" * 75)
    print(f"STEP: {step_name.upper()}")
    print("Command:", " ".join(cmd_args))
    print("=" * 75)

    res = subprocess.run(cmd_args, cwd=SCRIPT_DIR)
    if res.returncode != 0:
        print(f"Warning: Step '{step_name}' exited with return code {res.returncode}")
    else:
        print(f"Step '{step_name}' completed successfully.")


def main():
    parser = argparse.ArgumentParser(
        description="Master Downloader: Download Global Ocean Data (Argo Floats, Gliders, CMEMS Model)."
    )
    parser.add_argument(
        "--global",
        dest="is_global",
        action="store_true",
        help="Download data for the entire world globe.",
    )
    parser.add_argument(
        "--region",
        type=str,
        default="global",
        help="Ocean basin region (global, indian, atlantic, pacific, mediterranean, etc.).",
    )
    parser.add_argument(
        "--year",
        type=int,
        default=2026,
        help="Observation year (default: 2026).",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Limit number of profiles per platform for fast testing (e.g. 30).",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=8,
        help="Number of parallel worker threads.",
    )
    parser.add_argument(
        "--skip-argo",
        action="store_true",
        help="Skip Argo float profiles download.",
    )
    parser.add_argument(
        "--skip-glider",
        action="store_true",
        help="Skip autonomous glider profiles download.",
    )
    parser.add_argument(
        "--skip-model",
        action="store_true",
        help="Skip CMEMS model download.",
    )

    args = parser.parse_args()
    region = "global" if args.is_global else args.region

    print("=" * 75)
    print("INCOIS 3D OCEAN VISUALIZER - MASTER DATA DOWNLOADER")
    print(f"Scope:      {'ENTIRE WORLD GLOBE' if region == 'global' else region.upper()}")
    print(f"Year:       {args.year}")
    print(f"Limit:      {args.limit if args.limit else 'All matching profiles'}")
    print(f"Workers:    {args.workers}")
    print("=" * 75)

    # 1. Argo Floats
    if not args.skip_argo:
        argo_cmd = [
            PYTHON_EXE,
            os.path.join(SCRIPT_DIR, "download_argo.py"),
            "--region", region,
            "--year", str(args.year),
            "--workers", str(args.workers),
        ]
        if args.limit:
            argo_cmd.extend(["--limit", str(args.limit)])
        run_step("Argo Profiling Floats Download", argo_cmd)

    # 2. Autonomous Gliders
    if not args.skip_glider:
        glider_cmd = [
            PYTHON_EXE,
            os.path.join(SCRIPT_DIR, "download_glider.py"),
            "--region", region,
            "--workers", str(args.workers),
        ]
        if args.limit:
            glider_cmd.extend(["--limit", str(args.limit)])
        run_step("Autonomous Underwater Gliders Download", glider_cmd)

    # 3. Numerical Model
    if not args.skip_model:
        model_cmd = [
            PYTHON_EXE,
            os.path.join(SCRIPT_DIR, "download_model.py"),
            "--region", region,
            "--start-year", str(args.year),
            "--end-year", str(args.year),
            "--start-month", "6",
            "--end-month", "6",
        ]
        run_step("CMEMS Ocean Physics Numerical Model Download", model_cmd)

    print("\n" + "=" * 75)
    print("ALL DOWNLOAD TASKS COMPLETED!")
    print("Data directory location:", os.path.join(SCRIPT_DIR, "data"))
    print("  - Argo Profiles:   data/argo/")
    print("  - Glider Profiles: data/glider/")
    print("  - Model NetCDF:    data/model/")
    print("=" * 75)


if __name__ == "__main__":
    main()
