"""HTTP controls shared by all API routes, including validation errors."""
import json
import logging
import os
import uuid
from starlette.exceptions import HTTPException

from fastapi.responses import JSONResponse
from starlette.datastructures import MutableHeaders


logger = logging.getLogger("club.audit")
MAX_BODY = int(os.getenv("API_MAX_BODY_BYTES", "2097152"))
if MAX_BODY < 1:
    raise RuntimeError("API_MAX_BODY_BYTES must be positive")


class RequestPolicy:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        request_id = uuid.uuid4().hex
        status = 500
        started = False

        async def respond(message):
            nonlocal status, started
            if message["type"] == "http.response.start":
                started = True
                status = message["status"]
                headers = MutableHeaders(scope=message)
                headers["X-Request-ID"] = request_id
                headers["Cache-Control"] = "no-store"
                headers["X-Content-Type-Options"] = "nosniff"
                headers["Referrer-Policy"] = "no-referrer"
                headers["X-Frame-Options"] = "DENY"
            await send(message)

        # Count actual bytes before JSON parsing, even for chunked requests.
        received = 0

        async def bounded_receive():
            nonlocal received
            event = await receive()
            received += len(event.get("body", b""))
            if received > MAX_BODY:
                raise HTTPException(413, "Request too large")
            return event

        try:
            await self.app(scope, bounded_receive, respond)
        except Exception as error:
            # Exception text and tracebacks can contain SQL parameters or provider URLs.
            logger.error(json.dumps(dict(request_id=request_id, error=type(error).__name__)))
            if started:
                raise RuntimeError("Response interrupted: " + request_id) from None
            await JSONResponse({"detail": "Internal server error"}, 500)(scope, receive, respond)
        finally:
            route = getattr(scope.get("route"), "path", "unmatched")
            logger.info(json.dumps(dict(request_id=request_id, route=route, status=status,
                                        method=scope["method"], role=scope.get("audit_role", "anonymous"))))
