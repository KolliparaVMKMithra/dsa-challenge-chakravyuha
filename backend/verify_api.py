"""Compatibility entry point for the isolated API checks.

The old probe assumed an administrator with a fixed password and attempted
a broadcast against an existing server. Always start a disposable instance.
"""
from pathlib import Path
import subprocess
import sys


def test_chakravyuha_platform():
    subprocess.run([sys.executable, "-m", "backend.audit_checks"],
                   cwd=Path(__file__).resolve().parents[1], check=True)


if __name__ == "__main__":
    test_chakravyuha_platform()
