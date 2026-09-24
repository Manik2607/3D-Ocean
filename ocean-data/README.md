# Ocean Data Downloader & Index Toolkit

This toolkit provides automated, parallelized Python download scripts to acquire physical oceanographic data for the **entire world globe** or specific ocean basins (Atlantic, Pacific, Indian, Southern, Arctic, Mediterranean).

---

## Data Sources Covered

1. **Autonomous Argo Profiling Floats**:
   - Source: Global Data Assembly Centers (GDAC Coriolis / IFREMER).
   - Variables: Pressure/Depth (`PRES`), Temperature (`TEMP`), Practical Salinity (`PSAL`), Quality Control flags (`QC`).
   - Coverage: **Global** (All international DACs: INCOIS, AOML, Coriolis, CSIRO, BODC, JMA, KMA, MEDS, etc.).
   - Script: [`download_argo.py`](file:///c:/data/SIH/3D-Ocean/ocean-data/download_argo.py).

2. **Autonomous Underwater Gliders**:
   - Source: International OceanGliders / EGO GDAC.
   - Variables: CTD profiles (`PRES`, `TEMP`, `PSAL`, `CNDC`) and Dissolved Oxygen (`DOXY`), pitch, roll, heading.
   - Coverage: **Global** (Atlantic, Pacific, Indian, and Mediterranean missions).
   - Script: [`download_glider.py`](file:///c:/data/SIH/3D-Ocean/ocean-data/download_glider.py).

3. **CMEMS Numerical Ocean Physics Model**:
   - Source: Copernicus Marine Service (CMEMS 1/12° Analysis & Forecast / Reanalysis).
   - Variables: Sea water potential temperature (`thetao`), Salinity (`so`), Eastward velocity (`uo`), Northward velocity (`vo`).
   - Coverage: **Global** (`-180° to 180° Lon, -80° to 90° Lat`).
   - Script: [`download_model.py`](file:///c:/data/SIH/3D-Ocean/ocean-data/download_model.py).

---

## 1. Quick Start: Download Everything (Master Script)

To download sample data across all 3 platforms for the **whole world**:

```bash
# Quick test: 30 profiles from each platform worldwide
python download_all.py --global --limit 30

# Full download for the whole world
python download_all.py --global

# In-situ observations only (Argo floats + Gliders) worldwide
python download_all.py --global --skip-model --limit 50
```

---

## 2. Argo Profiling Floats (`download_argo.py`)

Downloads Argo float profiles from the Coriolis GDAC.

```bash
# Download global Argo float profiles (whole world globe)
python download_argo.py --global --limit 50

# Download Indian Ocean profiles (all DACs or INCOIS)
python download_argo.py --region indian

# Download Atlantic Ocean profiles
python download_argo.py --region atlantic --limit 50

# Download Pacific Ocean profiles
python download_argo.py --region pacific --limit 50

# Filter by specific DAC
python download_argo.py --dac incois
python download_argo.py --dac aoml
python download_argo.py --dac coriolis
```

### Command-Line Arguments:
- `--global`: Download profiles worldwide across all oceans.
- `--region`: Choose from `global`, `indian`, `atlantic`, `pacific`, `arabian_sea`, `bay_of_bengal`, `mediterranean`, `southern`, `arctic`.
- `--bbox MIN_LON MIN_LAT MAX_LON MAX_LAT`: Custom bounding box.
- `--dac`: Filter by Data Assembly Center (`incois`, `aoml`, `coriolis`, `csiro`, `all`).
- `--year`: Target year (default: `2026`).
- `--limit`: Maximum profiles to download for testing (e.g. `30`).
- `--workers`: Number of parallel download threads (default: `8`).

---

## 3. Autonomous Gliders (`download_glider.py`)

Downloads high-resolution mission dive profiles from the OceanGliders GDAC.

```bash
# Download global glider profiles (worldwide)
python download_glider.py --global --limit 30

# Download Atlantic Ocean gliders
python download_glider.py --ocean A --limit 50

# Download Pacific Ocean gliders
python download_glider.py --ocean P --limit 50

# Download Indian Ocean gliders
python download_glider.py --region indian
```

### Command-Line Arguments:
- `--global`: Download gliders worldwide.
- `--region`: Basin name (`global`, `indian`, `atlantic`, `pacific`, `mediterranean`).
- `--ocean`: Ocean basin code (`all`, `A` for Atlantic, `P` for Pacific, `I` for Indian).
- `--year`: Mission year (e.g. `2026`, `2025`, `2024`).
- `--limit`: Limit number of dive profiles downloaded.
- `--workers`: Number of worker threads (default: `8`).

---

## 4. CMEMS Numerical Model (`download_model.py`)

Downloads 3D ocean circulation model fields (temperature, salinity, u/v currents) using Copernicus Marine Service client.

```bash
# Download global model fields (whole world)
python download_model.py --global

# Download Indian Ocean model fields
python download_model.py --region indian

# Download North Atlantic model fields
python download_model.py --region north_atlantic

# Download Pacific model fields
python download_model.py --region pacific
```

*Note: CMEMS access requires free registration at [copernicus.eu](https://marine.copernicus.eu). Run `copernicusmarine login` once to configure credentials.*

---

## Data Directory Structure

All acquired datasets are automatically organized in `data/`:

```
ocean-data/
├── data/
│   ├── argo/
│   │   ├── ar_index_global_prof.txt         # 3.4M profile global index
│   │   ├── argo_global_2026_index.csv        # 126k global 2026 profiles
│   │   └── *.nc                              # Downloaded CTD NetCDF files
│   ├── glider/
│   │   ├── glider_global_index.csv          # 287k global dives (70 gliders)
│   │   └── <wmo>/                            # Glider WMO folders with NetCDFs
│   └── model/
│       ├── cmems_global_ocean_2026_06.nc     # Global 3D physical model NetCDF
│       └── cmems_indian_ocean_2026_06.nc     # High-res Indian Ocean NetCDF
```
