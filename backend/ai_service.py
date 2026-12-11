"""
AI Health Analysis Service for AQI India.

Supports live LLM analysis when an API key is configured via environment variables:
  - GEMINI_API_KEY or GOOGLE_API_KEY  (Gemini REST API)
  - OPENAI_API_KEY                    (OpenAI Chat Completions API)
  - ANTHROPIC_API_KEY                 (Anthropic Messages API)

Optional env overrides:
  - AI_PROVIDER: "gemini" | "openai" | "anthropic"
  - AI_MODEL:    override default model ID for the selected provider

When no API key is configured (or if the API call fails), falls back to a
transparent rule-based summary and explicitly marks ai_used=False.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import time
import urllib.error
import urllib.request
from typing import Any

DEFAULT_MODELS = {
    "gemini": "gemini-2.5-flash",
    "openai": "gpt-4o-mini",
    "anthropic": "claude-sonnet-4-6",
}

_GEMINI_RESOLVED_MODELS: dict[str, str] = {}


class _APIError(RuntimeError):
    """HTTP API error carrying status code and sanitized server message."""

    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code


def _detect_provider() -> tuple[str | None, str | None]:
    """Return (provider_name, api_key) based on env configuration."""
    preferred = os.environ.get("AI_PROVIDER", "").strip().lower()
    keys = {
        "gemini": os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"),
        "openai": os.environ.get("OPENAI_API_KEY"),
        "anthropic": os.environ.get("ANTHROPIC_API_KEY"),
    }
    if preferred in keys and keys[preferred]:
        return preferred, keys[preferred]
    for provider in ("gemini", "openai", "anthropic"):
        if keys[provider]:
            return provider, keys[provider]
    return None, None


def get_ai_status() -> dict[str, Any]:
    """Return honest configuration status for AI integration."""
    provider, _ = _detect_provider()
    model = os.environ.get("AI_MODEL") or (DEFAULT_MODELS[provider] if provider else None)
    return {
        "ai_configured": provider is not None,
        "ai_provider": provider or "none",
        "ai_model": model,
        "supported_env_vars": [
            "GEMINI_API_KEY",
            "GOOGLE_API_KEY",
            "OPENAI_API_KEY",
            "ANTHROPIC_API_KEY",
        ],
    }


def _build_prompt(state_name: str, detail: dict[str, Any], question: str | None = None) -> str:
    state = detail["state"]
    pollutants = state.get("pollutants", {})
    pol_str = ", ".join(
        f"{k}: {v} {'mg/m3' if k == 'CO' else 'ug/m3'}" for k, v in pollutants.items()
    )
    forecast = detail.get("forecast_24h", [])
    next_6h = forecast[6]["aqi"] if len(forecast) > 6 else state["aqi"]
    trend_note = (
        f"Next 6h simulated outlook AQI: {next_6h} "
        f"(currently {state['aqi']})."
    )

    base = (
        "You are an air quality and public health assistant for India.\n"
        "Note: The readings below come from a simulated educational demo, not live sensors.\n\n"
        f"State/UT: {state_name}\n"
        f"AQI: {state['aqi']} ({state['category']})\n"
        f"Pollutants: {pol_str}\n"
        f"Weather: {state['temperature']} C, Humidity {state['humidity']}%, Wind {state['wind_speed']} km/h\n"
        f"{trend_note}\n"
    )
    if question and question.strip():
        return (
            base
            + f"\nUser question: {question.strip()}\n"
            + "Answer concisely in 3-4 clear sentences grounded in the AQI and pollutant readings above."
        )
    return (
        base
        + "\nProvide a concise 4-sentence health advisory:\n"
        + "1. Primary health impact at this AQI level and sensitive groups at risk.\n"
        + "2. Dominant pollutant(s) from the readings above and likely general sources in this region.\n"
        + "3. One practical precaution for today (mask/outdoor timing/ventilation).\n"
        + "4. Short-term outlook based on the 6-hour trend.\n"
        + "Keep it plain text without markdown bullet lists."
    )


def _request_json(
    url: str,
    headers: dict[str, str],
    payload: dict[str, Any] | None = None,
    method: str = "POST",
    timeout: float | None = None,
) -> dict[str, Any]:
    effective_timeout = timeout if timeout is not None else float(os.environ.get("AI_TIMEOUT", "18"))
    body = json.dumps(payload).encode("utf-8") if payload is not None else None
    req_headers = dict(headers)
    if body is not None:
        req_headers.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=body, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=effective_timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="ignore")
        msg = exc.reason or f"HTTP {exc.code}"
        try:
            err_json = json.loads(raw)
            if isinstance(err_json, dict):
                err_obj = err_json.get("error")
                if isinstance(err_obj, dict) and err_obj.get("message"):
                    msg = str(err_obj["message"])
                elif err_json.get("message"):
                    msg = str(err_json["message"])
        except ValueError:
            if raw.strip():
                msg = raw.strip()[:200]
        raise _APIError(exc.code, f"HTTP {exc.code}: {msg}") from exc
    except urllib.error.URLError as exc:
        if isinstance(exc.reason, TimeoutError):
            raise TimeoutError("The read operation timed out") from exc
        raise


def _post_json(
    url: str,
    payload: dict[str, Any],
    headers: dict[str, str],
    timeout: float | None = None,
) -> dict[str, Any]:
    return _request_json(url, headers=headers, payload=payload, method="POST", timeout=timeout)


def _gemini_key_id(api_key: str) -> str:
    return hashlib.sha256(api_key.encode("utf-8")).hexdigest()[:16]


def _rank_gemini_models(models_payload: dict[str, Any]) -> list[str]:
    """Return available Gemini generateContent models ranked from most reliable to experimental."""
    candidates: list[str] = []
    excluded_tokens = (
        "tts",
        "image",
        "audio",
        "robotics",
        "computer-use",
        "embedding",
        "live",
        "veo",
        "imagen",
        "customtools",
    )
    for item in models_payload.get("models") or []:
        methods = item.get("supportedGenerationMethods") or []
        if "generateContent" not in methods:
            continue
        name = str(item.get("name") or "")
        if name.startswith("models/"):
            name = name[len("models/"):]
        if not name or not name.startswith("gemini"):
            continue
        if any(tok in name.lower() for tok in excluded_tokens):
            continue
        candidates.append(name)

    def score(name: str) -> tuple[int, int, int, int, tuple[int, ...], str]:
        lower = name.lower()
        is_stable = 0 if any(tok in lower for tok in ("omni", "exp", "preview", "alpha", "beta", "thinking")) else 1
        is_flash = 1 if "flash" in lower else 0
        not_lite = 1 if "lite" not in lower else 0
        not_latest_alias = 0 if "latest" in lower else 1
        ver_nums = tuple(int(x) for x in re.findall(r"\d+", lower)[:3])
        return (is_stable, is_flash, not_lite, not_latest_alias, ver_nums, lower)

    candidates.sort(key=score, reverse=True)
    return candidates


def _discover_gemini_models(api_key: str) -> list[str]:
    data = _request_json(
        "https://generativelanguage.googleapis.com/v1beta/models",
        headers={"x-goog-api-key": api_key},
        payload=None,
        method="GET",
    )
    return _rank_gemini_models(data)


def _gemini_generation_config(model: str) -> dict[str, Any]:
    lower = model.lower()
    cfg: dict[str, Any] = {"maxOutputTokens": 1024, "temperature": 0.4}
    if "2.5-flash" in lower:
        cfg["thinkingConfig"] = {"thinkingBudget": 0}
    elif lower.startswith("gemini-3") and "flash" in lower:
        cfg["thinkingConfig"] = {"thinkingLevel": "minimal"}
    return cfg


def _generate_gemini_content(
    api_key: str,
    model: str,
    prompt: str,
    timeout: float | None = None,
) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    gen_cfg = _gemini_generation_config(model)
    try:
        data = _post_json(
            url,
            {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": gen_cfg,
            },
            headers={"x-goog-api-key": api_key},
            timeout=timeout,
        )
    except _APIError as exc:
        if exc.status_code == 400 and "thinkingConfig" in gen_cfg and "thinking" in str(exc).lower():
            gen_cfg_plain = {k: v for k, v in gen_cfg.items() if k != "thinkingConfig"}
            data = _post_json(
                url,
                {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": gen_cfg_plain,
                },
                headers={"x-goog-api-key": api_key},
                timeout=timeout,
            )
        else:
            raise
    candidates = data.get("candidates") or []
    parts = (candidates[0].get("content") or {}).get("parts") or [] if candidates else []
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise ValueError("Empty response from Gemini API")
    return text


def _diversify_candidates(candidates: list[str], exclude: str, limit: int = 6) -> list[str]:
    """Select diverse fallback models (mixing flash, flash-lite, and 2.x/latest) to avoid one overloaded family."""
    filtered = [c for c in candidates if c != exclude]
    buckets: list[list[str]] = [
        [c for c in filtered if "lite" in c.lower()],
        [c for c in filtered if c.lower().startswith("gemini-2.") and "lite" not in c.lower()],
        [c for c in filtered if "latest" in c.lower()],
        [c for c in filtered if "lite" not in c.lower() and not c.lower().startswith("gemini-2.") and "latest" not in c.lower()],
    ]
    ordered: list[str] = []
    seen: set[str] = set()
    # Interleave buckets so lite, 2.x, latest, and 3.x are all sampled quickly
    max_len = max((len(b) for b in buckets), default=0)
    for idx in range(max_len):
        for bucket in buckets:
            if idx < len(bucket) and bucket[idx] not in seen:
                seen.add(bucket[idx])
                ordered.append(bucket[idx])
                if len(ordered) >= limit:
                    return ordered
    for c in filtered:
        if c not in seen:
            ordered.append(c)
            if len(ordered) >= limit:
                break
    return ordered


def _call_gemini(api_key: str, model: str, prompt: str) -> tuple[str, str]:
    key_id = _gemini_key_id(api_key)
    explicit_model = bool(os.environ.get("AI_MODEL"))
    target_model = model if explicit_model else _GEMINI_RESOLVED_MODELS.get(key_id, model)
    retryable_codes = (404, 429, 500, 502, 503, 504)
    transient_5xx = (500, 502, 503, 504)
    attempts: list[str] = []

    try:
        return _generate_gemini_content(api_key, target_model, prompt), target_model
    except (_APIError, TimeoutError) as first_exc:
        attempts.append(f"{target_model}: {first_exc}")
        is_timeout = isinstance(first_exc, TimeoutError)
        status_code = None if is_timeout else first_exc.status_code

        if explicit_model:
            if is_timeout or status_code in transient_5xx:
                time.sleep(0.6)
                return _generate_gemini_content(api_key, target_model, prompt), target_model
            raise

        _GEMINI_RESOLVED_MODELS.pop(key_id, None)
        if not is_timeout and status_code not in retryable_codes:
            raise

        # Cap per-attempt timeout on fallback so multiple slow models don't stall the UI
        fallback_timeout = 12.0 if is_timeout else 16.0
        candidates = _diversify_candidates(_discover_gemini_models(api_key), exclude=target_model, limit=6)
        for candidate in candidates:
            try:
                text = _generate_gemini_content(api_key, candidate, prompt, timeout=fallback_timeout)
                _GEMINI_RESOLVED_MODELS[key_id] = candidate
                return text, candidate
            except TimeoutError as exc:
                attempts.append(f"{candidate}: {exc}")
            except _APIError as exc:
                attempts.append(f"{candidate}: {exc}")
                if exc.status_code not in retryable_codes:
                    raise RuntimeError("; ".join(attempts)) from exc

        raise RuntimeError("; ".join(attempts)) from first_exc


def _call_openai(api_key: str, model: str, prompt: str) -> tuple[str, str]:
    data = _post_json(
        "https://api.openai.com/v1/chat/completions",
        {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 350,
            "temperature": 0.4,
        },
        headers={"Authorization": f"Bearer {api_key}"},
    )
    choices = data.get("choices") or []
    text = ((choices[0].get("message") or {}).get("content") or "").strip() if choices else ""
    if not text:
        raise ValueError("Empty response from OpenAI API")
    return text, model


def _call_anthropic(api_key: str, model: str, prompt: str) -> tuple[str, str]:
    data = _post_json(
        "https://api.anthropic.com/v1/messages",
        {
            "model": model,
            "max_tokens": 350,
            "messages": [{"role": "user", "content": prompt}],
        },
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
        },
    )
    blocks = data.get("content") or []
    text = "".join(b.get("text", "") for b in blocks if b.get("type") == "text").strip()
    if not text:
        raise ValueError("Empty response from Anthropic API")
    return text, model


def _rule_based_fallback(state_name: str, detail: dict[str, Any], question: str | None = None) -> str:
    state = detail["state"]
    aqi = state["aqi"]
    cat = state["category"]
    pm25 = state["pollutants"].get("PM2.5", 0)
    pm10 = state["pollutants"].get("PM10", 0)
    forecast = detail.get("forecast_24h", [])
    next_6h = forecast[6]["aqi"] if len(forecast) > 6 else aqi
    delta = next_6h - aqi

    if aqi <= 50:
        risk = "Air quality is Good with minimal health risk for all groups."
        precaution = "Outdoor exercise and normal ventilation are safe throughout the day."
    elif aqi <= 100:
        risk = "Air quality is Satisfactory; only unusually sensitive individuals may feel mild discomfort."
        precaution = "Sensitive individuals should monitor symptoms during prolonged outdoor exertion."
    elif aqi <= 200:
        risk = "Air quality is Moderate; children, elderly residents, and people with asthma or heart conditions may experience breathing discomfort."
        precaution = "Reduce prolonged heavy outdoor exertion and keep rescue inhalers handy if sensitive."
    elif aqi <= 300:
        risk = "Air quality is Poor and can cause breathing discomfort to most people on prolonged exposure."
        precaution = "Avoid heavy outdoor workouts, limit peak-hour travel, and wear an N95 mask outdoors."
    elif aqi <= 400:
        risk = "Air quality is Very Poor with significant respiratory illness risk on prolonged exposure."
        precaution = "Stay indoors as much as possible, keep windows closed, and wear a well-fitted N95/N99 mask if stepping out."
    else:
        risk = "Air quality is Severe and poses a serious health risk to everyone."
        precaution = "Avoid all outdoor exposure, keep doors/windows sealed, and use an N99 mask if travel is unavoidable."

    if delta > 10:
        trend = f"Over the next 6 hours, simulated AQI is projected to rise from {aqi} to {next_6h}."
    elif delta < -10:
        trend = f"Over the next 6 hours, simulated AQI is projected to ease from {aqi} to {next_6h}."
    else:
        trend = f"Over the next 6 hours, simulated AQI is expected to remain near {next_6h}."

    base_summary = (
        f"{state_name} currently shows simulated AQI {aqi} ({cat}). {risk} "
        f"Particulate levels are led by PM2.5 ({pm25} ug/m3) and PM10 ({pm10} ug/m3). "
        f"{precaution} {trend}"
    )
    if question and question.strip():
        return (
            f"Rule-based response for '{question.strip()}': {base_summary}"
        )
    return base_summary


def analyze_state_aqi(
    state_name: str,
    detail: dict[str, Any],
    question: str | None = None,
) -> dict[str, Any]:
    """Generate AI health analysis if configured, or return an honest rule-based fallback."""
    provider, api_key = _detect_provider()
    model = os.environ.get("AI_MODEL") or (DEFAULT_MODELS[provider] if provider else None)

    if not provider or not api_key or not model:
        return {
            "state": state_name,
            "analysis": _rule_based_fallback(state_name, detail, question),
            "ai_used": False,
            "mode": "rule_based_fallback",
            "provider": "none",
            "model": None,
            "configured": False,
            "is_simulated_input": True,
            "note": (
                "No LLM API key configured. Set GEMINI_API_KEY, OPENAI_API_KEY, or "
                "ANTHROPIC_API_KEY in the environment to enable live AI responses."
            ),
        }

    prompt = _build_prompt(state_name, detail, question)
    callers = {
        "gemini": _call_gemini,
        "openai": _call_openai,
        "anthropic": _call_anthropic,
    }
    try:
        text, used_model = callers[provider](api_key, model, prompt)
        return {
            "state": state_name,
            "analysis": text,
            "ai_used": True,
            "mode": "live_llm",
            "provider": provider,
            "model": used_model,
            "configured": True,
            "is_simulated_input": True,
            "note": "Generated by live LLM using simulated demo AQI readings.",
        }
    except (_APIError, RuntimeError, urllib.error.URLError, urllib.error.HTTPError, TimeoutError, ValueError, KeyError) as exc:
        return {
            "state": state_name,
            "analysis": _rule_based_fallback(state_name, detail, question),
            "ai_used": False,
            "mode": "fallback_after_error",
            "provider": provider,
            "model": model,
            "configured": True,
            "is_simulated_input": True,
            "error": str(exc),
            "note": f"Live {provider} call failed ({exc}); returned rule-based fallback.",
        }
