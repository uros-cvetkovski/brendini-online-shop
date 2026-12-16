"""Protection of the admin API (/api/manage/...).

Phase 5: a shared admin key. The admin panel sends it in the X-Admin-Key header and it must match
the ADMIN_API_KEY setting. Phase 6 replaces this with an Auth0 login (JWT check) — the admin
functions only call admin_error(), so nothing else changes.
"""
import hmac
import os

import azure.functions as func

from shared.http import error_response


def admin_error(req: func.HttpRequest) -> func.HttpResponse | None:
    """Returns an error response when the caller is not the admin, otherwise None."""
    expected = os.environ.get("ADMIN_API_KEY", "")
    if not expected:
        return error_response("adminDisabled", 503)  # the admin API is off until the key is set
    given = req.headers.get("x-admin-key", "")
    if not hmac.compare_digest(given.encode(), expected.encode()):  # constant-time comparison
        return error_response("unauthorized", 401)
    return None
