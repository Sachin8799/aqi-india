"""
Flask REST API Server for AQI India (Simulated Demo Mode)

Serves index.html and exposes the REST endpoints expected by the frontend:
  - GET /
  - GET /api/health
  - GET /api/states
  - GET /api/state/<name>
  - GET /api/rankings

All AQI readings and forecasts come from rule-based simulated heuristics
in ml/aqi_model.py (no live sensor feed, no trained Random Forest, no AI).
"""

from __future__ import annotations

import os
import sys

from flask import Flask, jsonify, request, send_from_directory

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.ai_service import analyze_state_aqi, get_ai_status  # noqa: E402
from ml.aqi_model import (  # noqa: E402
    MODEL_METADATA,
    SIMULATION_DISCLAIMER,
    STATES,
    get_all_states,
    get_rankings,
    get_state_detail,
)

app = Flask(__name__)


@app.after_request
def add_cors_headers(response):
    """Allow local file:// or cross-origin requests to reach /api/* cleanly."""
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.route("/")
def index():
    """Serve the standalone dashboard HTML."""
    return send_from_directory(ROOT_DIR, "index.html")


@app.route("/api/health")
def health():
    """Return server readiness and honest simulation + AI configuration metadata."""
    ai_status = get_ai_status()
    return jsonify({
        "status": "ok",
        "mode": "simulated_demo",
        "is_simulated": True,
        "ml_trained": False,
        "ai_enabled": ai_status["ai_configured"],
        "ai_status": ai_status,
        "data_source": "simulated_demo",
        "states_count": len(STATES),
        "model_info": MODEL_METADATA,
        "disclaimer": SIMULATION_DISCLAIMER,
    })


@app.route("/api/states")
def api_states():
    """Return simulated AQI data and summary for all 36 states & UTs."""
    return jsonify(get_all_states())


@app.route("/api/state/<state_name>")
def api_state_detail(state_name: str):
    """Return simulated current reading, 24h history, 24h forecast, and 7-day outlook."""
    detail = get_state_detail(state_name)
    if detail is None:
        return jsonify({
            "error": f"State '{state_name}' not found.",
            "is_simulated": True,
            "available_states": sorted(STATES.keys()),
        }), 404
    return jsonify(detail)


@app.route("/api/rankings")
def api_rankings():
    """Return simulated top polluted and cleanest state rankings."""
    return jsonify(get_rankings())


@app.route("/api/ai/status")
def api_ai_status():
    """Return whether an external LLM API key is configured."""
    return jsonify(get_ai_status())


@app.route("/api/ai/analyze", methods=["POST", "OPTIONS"])
def api_ai_analyze():
    """Generate AI health analysis (or transparent rule-based fallback) for a state."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True) or {}
    state_name = (payload.get("state") or "").strip()
    question = payload.get("question")

    if not state_name:
        return jsonify({"error": "Missing required 'state' field."}), 400

    detail = get_state_detail(state_name)
    if detail is None:
        return jsonify({
            "error": f"State '{state_name}' not found.",
            "available_states": sorted(STATES.keys()),
        }), 404

    result = analyze_state_aqi(detail["name"], detail, question=question)
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False, threaded=True)
