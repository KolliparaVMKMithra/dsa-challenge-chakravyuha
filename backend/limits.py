"""Bounded per-worker quotas. Enforce shared network limits at the ingress too."""
import hashlib
import os
import time
from threading import Lock

from fastapi import HTTPException


class MinuteQuota:
    def __init__(self, variable, default):
        self.limit = int(os.getenv(variable, str(default)))
        if self.limit < 1:
            raise RuntimeError(f"{variable} must be positive")
        self.lock = Lock()
        self.buckets = {}
        self.next_cleanup = 0

    def check(self, identity):
        key = hashlib.sha256(identity.strip().casefold().encode()).digest()
        with self.lock:
            now = time.monotonic()
            if now >= self.next_cleanup:
                self.buckets = {k: v for k, v in self.buckets.items() if v[0] > now}
                self.next_cleanup = now + 5
            expires, count = self.buckets.get(key, (now + 60, 0))
            if expires <= now:
                expires, count = now + 60, 0
            if count >= self.limit or (not count and len(self.buckets) >= 10000):
                raise HTTPException(429, "Please try again later.",
                                    headers={"Retry-After": str(int(expires - now) + 1)})
            self.buckets[key] = expires, count + 1
