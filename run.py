#!/usr/bin/env python3
"""
AQI India – Quick Start
  .venv/bin/python run.py
"""
import os
import socket
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
os.chdir(ROOT)

try:
    from backend.app import app
except ModuleNotFoundError as exc:
    venv_python = os.path.join(ROOT, ".venv", "bin", "python")
    print(f"Missing dependency: {exc}", file=sys.stderr)
    if os.path.exists(venv_python):
        print(f"Run with the project virtualenv instead:\n  {venv_python} run.py", file=sys.stderr)
    else:
        print("Install dependencies first:\n  pip install -r requirements.txt", file=sys.stderr)
    sys.exit(1)


def _is_port_available(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind((host, port))
            return True
        except OSError:
            return False


def _pick_port(host: str, preferred: int) -> int:
    if _is_port_available(host, preferred):
        return preferred
    for candidate in range(preferred + 1, preferred + 15):
        if _is_port_available(host, candidate):
            return candidate
    return preferred


if __name__ == "__main__":
    host = os.environ.get("HOST", "0.0.0.0")
    env_port = os.environ.get("PORT")
    if env_port:
        port = int(env_port)
    else:
        port = _pick_port(host, 5000)
        if port != 5000:
            print(
                f"Port 5000 is already in use (e.g. macOS AirPlay Receiver). "
                f"Using port {port} instead."
            )

    print(f"AQI India (Simulated Demo) running at: http://localhost:{port}")
    app.run(host=host, port=port, debug=False, threaded=True)
