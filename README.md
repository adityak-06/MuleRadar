# MuleRadar

MuleRadar is a graph-based financial investigation prototype for exploring potentially suspicious money movement across connected accounts. It combines transaction data preparation, NetworkX graph analysis, and a Cytoscape.js trail dashboard. The React login frontend uses Auth0 Universal Login, and the FastAPI API includes JWT validation and role-based permission examples.

## Project structure

- `phase1.ipynb`, `phase2.ipynb`, `phase.ipynb` — research data preparation, graph construction, and trail analysis notebooks.
- `frontend/` — React + Vite login frontend with Auth0 integration.
- `backend/` — FastAPI JWT validation and role permission layer.
- `*.png` — presentation assets, when present in the checkout.

## Run the frontend

See `frontend/README.md` for Auth0 setup. Then:

```powershell
cd frontend
npm install
npm run dev
```

## Run the API

See `backend/README.md` for Auth0 API and environment setup. Create a virtual environment, install `backend/requirements.txt`, configure `backend/.env`, then run:

```powershell
uvicorn app.main:app --reload --port 8000
```

## Datasets

Raw CSV and ZIP datasets are excluded from Git because they are large research files. Place the datasets locally in the project root before running the notebooks. Do not commit private or bank-provided transaction data.

## Access roles

- `admin` — manage organization users and assign roles; upload datasets; read investigations.
- `analyst` — upload datasets and read investigations.
- `sensitive_data_viewer` — read investigations and request access to protected transaction amounts.

The API demonstrates authorization gates. Production data routes must apply the verified organization ID to every data query and enforce sensitive-field permissions in the backend.
