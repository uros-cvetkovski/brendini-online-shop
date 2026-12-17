"""Protection of the admin API (/api/manage/...).

Two modes, chosen by the app settings:

1. Auth0 (AUTH0_DOMAIN + AUTH0_AUDIENCE are set) — used on Azure.
   The admin logs in on Auth0's page; the admin panel then sends an access token (a JWT) in the
   header "Authorization: Bearer <token>". We check that the token:
     - is signed by our Auth0 tenant (RS256, public keys from https://<domain>/.well-known/jwks.json),
     - was issued by https://<domain>/ for our API (audience) and has not expired,
     - carries the permission "manage:shop" (given to the Admin role in Auth0).
   No valid token -> 401, valid token without the permission -> 403.

2. Admin key (only ADMIN_API_KEY is set) — for local development without Auth0.
   The X-Admin-Key header must match ADMIN_API_KEY.

Neither is set -> the admin API is off (503).
"""
import hmac
import logging
import os

import azure.functions as func
import jwt

from shared.http import error_response

ADMIN_PERMISSION = "manage:shop"
_jwks_clients: dict[str, jwt.PyJWKClient] = {}


def _auth0_settings() -> tuple[str, str] | None:
    domain = os.environ.get("AUTH0_DOMAIN", "").strip()
    audience = os.environ.get("AUTH0_AUDIENCE", "").strip()
    if not domain or not audience:
        return None
    domain = domain.removeprefix("https://").removeprefix("http://").rstrip("/")
    return domain, audience


def _jwks_client(domain: str) -> jwt.PyJWKClient:
    """One client per tenant; it caches Auth0's public keys, so they are not fetched on every request."""
    if domain not in _jwks_clients:
        _jwks_clients[domain] = jwt.PyJWKClient(
            f"https://{domain}/.well-known/jwks.json", cache_keys=True, lifespan=3600
        )
    return _jwks_clients[domain]


def _bearer_token(req: func.HttpRequest) -> str:
    header = req.headers.get("authorization", "")
    scheme, _, token = header.partition(" ")
    return token.strip() if scheme.lower() == "bearer" else ""


def verify_token(token: str, domain: str, audience: str) -> dict:
    """Returns the token's claims, or raises jwt.InvalidTokenError / jwt.PyJWKClientError."""
    signing_key = _jwks_client(domain).get_signing_key_from_jwt(token)
    return jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],  # never accept "none" or a symmetric (HS256) token
        audience=audience,
        issuer=f"https://{domain}/",
        options={"require": ["exp", "iss", "aud", "sub"]},
    )


def admin_error(req: func.HttpRequest) -> func.HttpResponse | None:
    """Returns an error response when the caller is not the admin, otherwise None."""
    auth0 = _auth0_settings()
    if auth0:
        token = _bearer_token(req)
        if not token:
            return error_response("unauthorized", 401)
        try:
            claims = verify_token(token, *auth0)
        except (jwt.InvalidTokenError, jwt.PyJWKClientError) as e:
            logging.warning("Rejected admin token: %s", e)
            return error_response("unauthorized", 401)
        if ADMIN_PERMISSION not in (claims.get("permissions") or []):
            return error_response("forbidden", 403)
        return None

    expected = os.environ.get("ADMIN_API_KEY", "")
    if not expected:
        return error_response("adminDisabled", 503)
    given = req.headers.get("x-admin-key", "")
    if not hmac.compare_digest(given.encode(), expected.encode()):  # constant-time comparison
        return error_response("unauthorized", 401)
    return None
