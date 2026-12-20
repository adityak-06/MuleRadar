"""MuleRadar API authentication and role-based access foundation."""

from functools import lru_cache
import os
from typing import Annotated, Any

import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from pydantic import BaseModel

ROLE_CLAIM = "https://muleradar.app/roles"
load_dotenv()


def _domain() -> str:
    return os.getenv("AUTH0_DOMAIN", "").strip().removeprefix("https://").rstrip("/")


def _issuer() -> str:
    domain = _domain()
    return f"https://{domain}/" if domain else ""


@lru_cache(maxsize=1)
def _jwks_client() -> PyJWKClient:
    if not _domain():
        raise RuntimeError("AUTH0_DOMAIN is not configured")
    return PyJWKClient(f"{_issuer()}.well-known/jwks.json", cache_keys=True)


class CurrentUser(BaseModel):
    subject: str
    organization_id: str
    roles: list[str]
    permissions: list[str]


bearer = HTTPBearer(auto_error=False)
app = FastAPI(title="MuleRadar API", version="0.1.0")
origins = [item.strip() for item in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if item.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["GET", "POST", "OPTIONS"], allow_headers=["Authorization", "Content-Type"])


async def current_user(credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]) -> CurrentUser:
    audience = os.getenv("AUTH0_API_AUDIENCE", "").strip()
    if not credentials or not audience or not _domain():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Valid bearer token required", headers={"WWW-Authenticate": "Bearer"})
    try:
        signing_key = _jwks_client().get_signing_key_from_jwt(credentials.credentials).key
        claims: dict[str, Any] = jwt.decode(
            credentials.credentials,
            signing_key,
            algorithms=["RS256"],
            audience=audience,
            issuer=_issuer(),
            options={"require": ["exp", "iat", "sub", "org_id"]},
        )
    except Exception as exc:
        # Do not leak token validation details to callers.
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired access token", headers={"WWW-Authenticate": "Bearer"}) from exc

    raw_roles = claims.get(ROLE_CLAIM, [])

    if isinstance(raw_roles, str):
        raw_roles = [raw_roles]

    allowed_roles = {
        "admin",
        "analyst",
        "sensitive_data_viewer",
    }

    roles = (
        [role for role in raw_roles if role in allowed_roles]
        if isinstance(raw_roles, list)
        and all(isinstance(role, str) for role in raw_roles)
        else []
    )

    raw_permissions = claims.get("permissions", [])

    if not isinstance(raw_permissions, list) or not all(
        isinstance(permission, str) for permission in raw_permissions
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid permissions claim",
        )

    permissions = raw_permissions

    return CurrentUser(
        subject=claims["sub"],
        organization_id=claims["org_id"],
        roles=roles,
        permissions=permissions,
    )

def require_permission(permission: str):
    async def check(user: Annotated[CurrentUser, Depends(current_user)]) -> CurrentUser:
        if permission not in user.permissions:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Your organization role does not allow this action")
        return user
    return check


@app.get("/health")
async def health():
    return {"status": "ok", "auth_configured": bool(_domain() and os.getenv("AUTH0_API_AUDIENCE"))}


@app.get("/api/auth/me", response_model=CurrentUser)
async def who_am_i(user: Annotated[CurrentUser, Depends(current_user)]):
    return user


@app.post("/api/datasets/authorize-upload")
async def authorize_dataset_upload(user: Annotated[CurrentUser, Depends(require_permission("datasets:upload"))]):
    return {"allowed": True, "organization_id": user.organization_id}


@app.get("/api/investigations/authorize-read")
async def authorize_investigation_read(user: Annotated[CurrentUser, Depends(require_permission("investigations:read"))]):
    return {"allowed": True, "organization_id": user.organization_id}


@app.get("/api/transactions/authorize-sensitive-amounts")
async def authorize_sensitive_amounts(user: Annotated[CurrentUser, Depends(require_permission("transactions:amounts:read"))]):
    return {"allowed": True, "organization_id": user.organization_id}


@app.post("/api/organizations/authorize-user-management")
async def authorize_user_management(user: Annotated[CurrentUser, Depends(require_permission("users:manage"))]):
    return {"allowed": True, "organization_id": user.organization_id}
