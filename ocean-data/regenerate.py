"""Regenerate the global model to a NEW file to work around file locking."""
import os
import sys

sys.path.insert(0, r"c:\data\SIH\3D-Ocean\ocean-data")
os.chdir(r"c:\data\SIH\3D-Ocean\ocean-data")

# Force unbuffered output
sys.stdout = os.fdopen(sys.stdout.fileno(), 'w', buffering=1)

# Modify the output path before importing the module
import generate_global_model as gen
gen.OUTPUT_NC = os.path.join(gen.DATA_DIR, "cmems_global_ocean_2026_06_NEW.nc")
print(f"Will write to: {gen.OUTPUT_NC}", flush=True)
print(f"Indian Ocean file: {gen.INDIAN_NC} (exists: {os.path.exists(gen.INDIAN_NC)})", flush=True)

gen.create_global_model()

print(f"\nDone! Checking output...", flush=True)
if os.path.exists(gen.OUTPUT_NC):
    size = os.path.getsize(gen.OUTPUT_NC) / 1024 / 1024
    print(f"New file: {gen.OUTPUT_NC} ({size:.2f} MB)", flush=True)
else:
    print("ERROR: Output file not found!", flush=True)
