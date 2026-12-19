# MuleRadar API

FastAPI authentication and role permission layer. It verifies Auth0 access tokens using the tenant JWKS and requires an organization claim. Authorization is deny-by-default.

## Local setup

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `AUTH0_DOMAIN` and `AUTH0_API_AUDIENCE` in `.env` to the same tenant and API identifier configured in Auth0 and `frontend/.env`. Then run:

```powershell
uvicorn app.main:app --reload --port 8000
```

## Role permissions

| Auth0 role | API permissions |
|---|---|
| `admin` | `users:manage`, `datasets:upload`, `investigations:read` |
| `analyst` | `datasets:upload`, `investigations:read` |
| `sensitive_data_viewer` | `investigations:read`, `transactions:amounts:read` |

The `/api/*/authorize-*` endpoints demonstrate the authorization checks. Wire the same dependencies into the real upload, investigation, and transaction routes. Every data query must also filter by `organization_id` from the verified token. Do not trust an organization ID supplied in a request body or query parameter.

Amounts must be omitted from API responses unless the request passes `transactions:amounts:read`. A hidden frontend field is not an access control boundary. Add audit logging around sensitive-data reads before production use.
