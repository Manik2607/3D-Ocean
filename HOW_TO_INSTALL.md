# How to Install & Run — INCOIS 3D Ocean Visualization & Analytics Platform

> **Target audience:** Developers and autonomous coding agents setting up this repository (`c:\data\SIH\3D-Ocean` / `SIH 2026 Problem Statement #26067`).
> All file paths, environment variables, commands, and Python scripts below are verified against the current `main` branch.

---

## 1. Agent Quick-Start Summary

If you are an agent installing this project for a user, choose **one** data mode before starting the backend:

- **Mode 1 — Fast Setup (`DATA_SOURCE=huggingface`, No Data Website Login Required):**
  - Streams the 2.1 GB CMEMS model and on-demand Argo/Glider profiles from the public Hugging Face dataset `Yuvi2006pro/ocean-data`.
  - Requires **no Copernicus Marine username/password** and **no manual `ocean-data/download_*.py` runs**.
- **Mode 2 — Full Local Dataset (`DATA_SOURCE=local`):**
  - Reads files from `ocean-data/data/` (`model/`, `argo/`, `glider/`).
  - Requires running the three Python downloaders in `ocean-data/` (team CMEMS credentials `ys1234` / `Yuvisih@ocean123` are pre-configured in `ocean-data/download_model.py`).

### Minimal Command Sequence (Windows PowerShell)

```powershell
# 1. Backend virtual environment & dependencies
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt

# (Only needed if running ocean-data/ download scripts locally)
pip install copernicusmarine requests

# 2. Configure backend/.env (choose huggingface OR local)
# Option A (no CMEMS login needed): set DATA_SOURCE=huggingface in backend\.env
# Option B (local files):           set DATA_SOURCE=local in backend\.env and run ocean-data scripts

# 3. Start Backend (http://localhost:8000)
uvicorn app.main:app --host 0.0.0.0 --port 8000

# 4. In a second terminal: Frontend (http://localhost:3000)
cd frontend
npm install
npm start
```

---

## 2. Website Credentials, IDs, Passwords & API Keys

### A. Data Source Websites

| Service / Website | Used By | Login / ID & Password Required? | How to Configure |
| :--- | :--- | :--- | :--- |
| **Copernicus Marine Service (CMEMS)**<br>`https://marine.copernicus.eu/`<br>Register: `https://data.marine.copernicus.eu/register` | `ocean-data/download_model.py` | **YES** (Team account pre-configured) | **Team CMEMS Credentials:**<br>Username: `ys1234`<br>Password: `Yuvisih@ocean123`<br>These are hardcoded as defaults in `ocean-data/download_model.py`, or can be supplied via `copernicusmarine login` / environment variables below. |
| **Hugging Face Dataset**<br>`https://huggingface.co/datasets/Yuvi2006pro/ocean-data` | `backend/app/providers/huggingface.py` (when `DATA_SOURCE=huggingface`) | **NO** (Public repository) | Set `DATA_SOURCE=huggingface`, `HF_DATASET_REPO=Yuvi2006pro/ocean-data`, `HF_REVISION=main` in `backend/.env`. Only set `HF_TOKEN=hf_...` if you switch to a private dataset repo. |
| **IFREMER / Coriolis Argo GDAC**<br>`https://data-argo.ifremer.fr` | `ocean-data/download_argo.py` & on-demand fallback in `local.py` | **NO** (Public HTTPS) | No credentials needed. |
| **IFREMER OceanGliders GDAC**<br>`ftp://ftp.ifremer.fr/ifremer/glider/v2` | `ocean-data/download_glider.py` & on-demand fallback in `local.py` | **NO** (Anonymous FTP) | Script calls anonymous `ftp.login()`. No username/password needed. |

### B. Authenticating CMEMS for `download_model.py` (Interactive or Agent-Automated)

`ocean-data/download_model.py` is already pre-configured with the team's CMEMS credentials (`ys1234` / `Yuvisih@ocean123`), so running `python download_model.py` works out of the box. You can also authenticate explicitly using either method below:

**Option 1 — Interactive CLI (saves credentials to `~/.copernicusmarine/`):**
```powershell
copernicusmarine login --username ys1234 --password "Yuvisih@ocean123"
```

**Option 2 — Non-Interactive Environment Variables (recommended for agents/scripts):**
```powershell
# PowerShell
$env:COPERNICUSMARINE_SERVICE_USERNAME="ys1234"
$env:COPERNICUSMARINE_SERVICE_PASSWORD="Yuvisih@ocean123"
```
```bash
# Linux / macOS (bash)
export COPERNICUSMARINE_SERVICE_USERNAME="ys1234"
export COPERNICUSMARINE_SERVICE_PASSWORD="Yuvisih@ocean123"
```

### C. Web Application & Frontend Tokens

- **3D-Ocean Website (`http://localhost:3000`):** **No login / ID / password.** All routes (`/`, `/explorer`, `/comparison`, `/alerts`, `/analytics`, `/data`, `/about`) open directly.
- **Cesium Ion Token (`CESIUM_ION_TOKEN`):** Embedded in `frontend/src/components/Explorer/GlobeViewer.jsx` for CesiumJS globe imagery/terrain. If the globe fails to load tiles or reports a token error, register for a free token at `https://cesium.com/ion/` and replace `CESIUM_ION_TOKEN` in `frontend/src/components/Explorer/GlobeViewer.jsx`.
- **Frontend Backend URL (`REACT_APP_API_URL`):** Set in `frontend/.env` to `http://localhost:8000/api/v1` for local development (note: `frontend/.env.example` shows a placeholder `https://your-backend-service.onrender.com/api/v1` for production deployment on Vercel).

---

## 3. Prerequisites

Verify these tools are installed before starting:

- **Python:** `3.10+` (`3.11.9` is used in `render.yaml` and `backend/Dockerfile`) — check with `python --version`
- **Node.js:** `18.x+` — check with `node --version`
- **npm:** `9.x+` — check with `npm --version`
- **Git:** check with `git --version`
- **Disk space:**
  - `DATA_SOURCE=local` full Indian Ocean dataset: ~3–4 GB (`cmems_indian_ocean_2026_06.nc` is ~2.18 GB + Argo `.nc` files + Glider `.nc` files + raw index files)
  - `DATA_SOURCE=huggingface`: ~2.2 GB cached in `~/.cache/huggingface/ocean_data` (or `HF_CACHE_DIR`)

---

## 4. Which Python Files to Run (Complete Reference)

### A. Data Acquisition Scripts (`ocean-data/`) — Run Only for `DATA_SOURCE=local`

Run these from the `ocean-data/` directory (with your Python virtual environment activated). None of these scripts take CLI flags on `main`; all parameters (region bounds, year, `MAX_WORKERS`, `MAX_PROFILES`) are configured at the top of each file.

| Order | Python File | Purpose | Website / Source | Credentials Needed? | Output Location |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `ocean-data/download_argo.py` | Downloads global Argo profile index (`ar_index_global_prof.txt.gz`), filters 2026 INCOIS floats in the Indian Ocean (`-40°` to `30°` Lat, `20°` to `120°` Lon), and downloads `.nc` CTD profiles. | `data-argo.ifremer.fr` (HTTPS) | No | `ocean-data/data/argo/` & `argo_incois_indian_ocean_2026_index.csv` |
| 2 | `ocean-data/download_glider.py` | Downloads `glider_prof_index.txt`, filters 2026 Indian Ocean glider dives, and downloads `.nc` CTD + DOXY profiles. | `ftp.ifremer.fr` (Anonymous FTP) | No | `ocean-data/glider_prof_index.txt`, `ocean-data/data/glider/<wmo>/` & `glider_2026_indian_ocean_index.csv` |
| 3 | `ocean-data/download_model.py` | Subsets CMEMS `cmems_mod_glo_phy_my_0.083deg_P1D-m` (`thetao`, `so`, `uo`, `vo`) for June 1–23, 2026 (`0.494m`–`1062.44m`, Indian Ocean `20°E–120°E`, `-40°S–30°N`). | `marine.copernicus.eu` (`copernicusmarine`) | **Yes (CMEMS ID & Password)** | `ocean-data/data/model/cmems_indian_ocean_2026_06.nc` |

```powershell
cd ocean-data
python download_argo.py
python download_glider.py
python download_model.py
```

> **Note:** Initial download of all three datasets typically takes **40–60 minutes** depending on network speed.
> If `ocean-data/data/` already contains `model/cmems_indian_ocean_2026_06.nc`, `argo/argo_incois_indian_ocean_2026_index.csv`, and `glider/glider_2026_indian_ocean_index.csv`, you can skip downloading and start the backend immediately with `DATA_SOURCE=local`.

### B. Data Inspection & Analysis Scripts (`ocean-data/`) — Optional Diagnostics

Run these to verify downloaded NetCDF files on disk:

| Python File | Purpose | Expected File on Disk |
| :--- | :--- | :--- |
| `ocean-data/inspect_argo.py` | Prints dimensions, variables, and T/S profile summary for a sample Argo float. | `ocean-data/data/argo/R1902669_085.nc` |
| `ocean-data/inspect_glider.py` | Inspects dimensions, CTD, and `DOXY` ranges for a sample glider dive. | `ocean-data/data/glider/6801558/R6801558_20260203_001.nc` |
| `ocean-data/analyze/analyze_argo_data.py` | Counts all Argo `.nc` files and unique floats in `ocean-data/data/argo/`. | `ocean-data/data/argo/**/*.nc` |
| `ocean-data/analyze/analyze_glider_data.py` | Counts all Glider `.nc` files and unique gliders in `ocean-data/data/glider/`. | `ocean-data/data/glider/**/*.nc` |
| `ocean-data/analyze/analyze_model_data.py` | Prints size, coordinate bounds, and variable shapes of the CMEMS NetCDF. | `ocean-data/data/model/cmems_indian_ocean_2026_06.nc` |

### C. Backend Server Entry Point (`backend/`) — Required

Run one of the following from `backend/` (with `backend/venv` activated):

- `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000` (development with auto-reload)
- `python -m app.main` (runs Uvicorn on `0.0.0.0:8000` or `$PORT`, no reload; also what `backend/run_backend.ps1` invokes)

### D. Automated Verification & Benchmark Scripts (`backend/`) — Recommended After Install

| Python File | How to Run | Requires Running Server? | What It Tests |
| :--- | :--- | :--- | :--- |
| `backend/test_api_endpoints.py` | `cd backend && python test_api_endpoints.py` | No (uses FastAPI `TestClient`) | Tests 20 endpoints (`/health`, `/metadata/*`, `/model/*`, `/argo/*`, `/gliders/*`, `/observations/*`, `/comparison/*`, `/analytics/*`) against active `DATA_SOURCE`. |
| `backend/test_hf_and_local_modes.py` | `cd backend && python test_hf_and_local_modes.py` | No (uses FastAPI `TestClient`) | Tests both `local` and `huggingface` modes, cache HIT/MISS speedup, and fail-fast error handling. |
| `backend/test_performance.py` | `cd backend && python test_performance.py` | **Yes** (`http://localhost:8000` must be running) | Benchmarks legacy `/data/metadata` and `/data/tile` latency and throughput. |

---

## 5. Detailed Installation Steps

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd 3D-Ocean
```

### Step 2: Set Up the Python Backend

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

**Linux / macOS:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If you plan to run the download scripts in `ocean-data/`, also install:
```bash
pip install copernicusmarine requests
```

### Step 3: Configure `backend/.env`

Create or edit `backend/.env` (use `backend/.env.example` as a reference).

**For Hugging Face mode (no CMEMS login or manual download required):**
```env
DATA_SOURCE=huggingface
HF_DATASET_REPO=Yuvi2006pro/ocean-data
HF_REVISION=main
CACHE_ENABLED=true
CACHE_MAX_ENTRIES=128
```

**For Local mode (requires files in `ocean-data/data/`):**
```env
DATA_SOURCE=local
CACHE_ENABLED=true
CACHE_MAX_ENTRIES=128
# Optional path overrides (auto-resolved relative to repo root if omitted):
# LOCAL_DATA_ROOT=../ocean-data/data
# CMEMS_MODEL_PATH=../ocean-data/data/model/cmems_indian_ocean_2026_06.nc
# ARGO_DATA_DIR=../ocean-data/data/argo
# ARGO_INDEX_CSV=../ocean-data/data/argo/argo_incois_indian_ocean_2026_index.csv
# GLIDER_DATA_DIR=../ocean-data/data/glider
# GLIDER_INDEX_CSV=../ocean-data/data/glider/glider_2026_indian_ocean_index.csv
```

> **Note:** On startup, `backend/app/main.py` calls `provider.validate_connection()` and **fails fast** if `DATA_SOURCE=local` is selected but the required files in `ocean-data/data/` are missing.

### Step 4: Set Up the React Frontend

Open a new terminal in `frontend/`:

```bash
cd frontend
npm install
```

Ensure `frontend/.env` points to your local backend:

```env
REACT_APP_API_URL=http://localhost:8000/api/v1
BROWSER=none
```

### Step 5: Run Both Services

**Terminal 1 (Backend):**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm start
```

**Or launch both in separate PowerShell windows from the repo root:**
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; .\venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm start"
```

---

## 6. Verification URLs & Endpoints

Once both servers are running:

- **Web Application UI:** `http://localhost:3000`
- **Backend API Base:** `http://localhost:8000`
- **Health Check:** `http://localhost:8000/health` (expected JSON includes `"status": "healthy"` and `"data_source": "LOCAL"` or `"HUGGINGFACE"`)
- **Swagger Interactive Docs:** `http://localhost:8000/docs`
- **ReDoc Docs:** `http://localhost:8000/redoc`

Run the backend test suite to confirm everything passes:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python test_api_endpoints.py
```

---

## 7. Troubleshooting

1. **`LOCAL data source verification failed. Missing files/directories`**
   - Either run `download_argo.py`, `download_glider.py`, and `download_model.py` inside `ocean-data/`, **or** switch `DATA_SOURCE=huggingface` in `backend/.env`.
2. **`ModuleNotFoundError: No module named 'copernicusmarine'`**
   - `copernicusmarine` is only required for `ocean-data/download_model.py` and is not in `backend/requirements.txt`. Install it with `pip install copernicusmarine`.
3. **CMEMS authentication error when running `download_model.py`**
   - `ocean-data/download_model.py` defaults to team credentials (`ys1234` / `Yuvisih@ocean123`). If overridden by stale environment variables or `~/.copernicusmarine/`, run `copernicusmarine login --username ys1234 --password "Yuvisih@ocean123"` or set `COPERNICUSMARINE_SERVICE_USERNAME` / `COPERNICUSMARINE_SERVICE_PASSWORD`.
4. **Port `8000` or `3000` already in use**
   - Run backend on another port (`uvicorn app.main:app --reload --port 8001`) and update `REACT_APP_API_URL` in `frontend/.env` to match.
5. **CesiumJS globe blank or imagery error**
   - Confirm internet access (CesiumJS 1.114 loads from CDN) and check `CESIUM_ION_TOKEN` in `frontend/src/components/Explorer/GlobeViewer.jsx`.
