"""
Simulated AQI Data & Forecast Generator (Demo Only)

IMPORTANT:
- This module generates synthetic/simulated air quality values using
  rule-based baseline, seasonal, diurnal (hourly), and weekday heuristics.
- It does NOT connect to live CPCB/SAFAR/IMD sensors.
- It does NOT train or run a Random Forest or any machine learning / AI model.
"""

from __future__ import annotations

from datetime import datetime, timedelta
import hashlib
import math
import random
from typing import Any

# 36 Indian States & Union Territories matching index.html and AQIIndia.jsx
STATES: dict[str, dict[str, Any]] = {
    "Delhi":                {"lat": 28.70, "lon": 77.10, "base": 240, "v": 70, "cities": ["New Delhi", "Dwarka", "Rohini", "Noida", "Gurugram"]},
    "Uttar Pradesh":        {"lat": 26.85, "lon": 80.95, "base": 215, "v": 65, "cities": ["Lucknow", "Kanpur", "Agra", "Varanasi", "Prayagraj"]},
    "Bihar":                {"lat": 25.10, "lon": 85.31, "base": 185, "v": 55, "cities": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"]},
    "Punjab":               {"lat": 31.15, "lon": 75.34, "base": 195, "v": 65, "cities": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala"]},
    "Haryana":              {"lat": 29.06, "lon": 76.09, "base": 190, "v": 60, "cities": ["Gurugram", "Faridabad", "Panipat", "Ambala"]},
    "Rajasthan":            {"lat": 27.02, "lon": 74.22, "base": 155, "v": 55, "cities": ["Jaipur", "Jodhpur", "Kota", "Udaipur"]},
    "West Bengal":          {"lat": 22.99, "lon": 87.85, "base": 155, "v": 50, "cities": ["Kolkata", "Howrah", "Durgapur", "Siliguri"]},
    "Madhya Pradesh":       {"lat": 22.97, "lon": 78.66, "base": 135, "v": 45, "cities": ["Bhopal", "Indore", "Gwalior", "Jabalpur"]},
    "Chandigarh":           {"lat": 30.73, "lon": 76.78, "base": 135, "v": 45, "cities": ["Chandigarh", "Mohali", "Panchkula"]},
    "Maharashtra":          {"lat": 19.75, "lon": 75.71, "base": 135, "v": 45, "cities": ["Mumbai", "Pune", "Nagpur", "Nashik"]},
    "Gujarat":              {"lat": 22.26, "lon": 71.19, "base": 125, "v": 45, "cities": ["Ahmedabad", "Surat", "Vadodara", "Rajkot"]},
    "Jharkhand":            {"lat": 23.61, "lon": 85.28, "base": 145, "v": 48, "cities": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro"]},
    "Chhattisgarh":         {"lat": 21.28, "lon": 81.87, "base": 110, "v": 40, "cities": ["Raipur", "Bilaspur", "Durg", "Korba"]},
    "Telangana":            {"lat": 18.11, "lon": 79.02, "base": 100, "v": 38, "cities": ["Hyderabad", "Warangal", "Nizamabad"]},
    "Odisha":               {"lat": 20.95, "lon": 85.10, "base": 95,  "v": 35, "cities": ["Bhubaneswar", "Cuttack", "Rourkela"]},
    "Andhra Pradesh":       {"lat": 15.91, "lon": 79.74, "base": 85,  "v": 32, "cities": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati"]},
    "Karnataka":            {"lat": 15.32, "lon": 75.71, "base": 88,  "v": 32, "cities": ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"]},
    "Tamil Nadu":           {"lat": 11.13, "lon": 78.66, "base": 84,  "v": 30, "cities": ["Chennai", "Coimbatore", "Madurai", "Salem"]},
    "Dadra & Nagar Haveli": {"lat": 20.18, "lon": 73.02, "base": 92,  "v": 34, "cities": ["Silvassa", "Amli"]},
    "Puducherry":           {"lat": 11.94, "lon": 79.81, "base": 62,  "v": 22, "cities": ["Puducherry", "Karaikal"]},
    "Assam":                {"lat": 26.20, "lon": 92.94, "base": 72,  "v": 28, "cities": ["Guwahati", "Silchar", "Dibrugarh"]},
    "Uttarakhand":          {"lat": 30.07, "lon": 79.02, "base": 65,  "v": 25, "cities": ["Dehradun", "Haridwar", "Rishikesh", "Nainital"]},
    "Tripura":              {"lat": 23.94, "lon": 91.99, "base": 58,  "v": 22, "cities": ["Agartala", "Udaipur", "Dharmanagar"]},
    "Kerala":               {"lat": 10.85, "lon": 76.27, "base": 55,  "v": 20, "cities": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur"]},
    "Jammu & Kashmir":      {"lat": 33.78, "lon": 76.58, "base": 76,  "v": 28, "cities": ["Srinagar", "Jammu", "Anantnag"]},
    "Himachal Pradesh":     {"lat": 31.10, "lon": 77.17, "base": 42,  "v": 16, "cities": ["Shimla", "Dharamsala", "Manali", "Kullu"]},
    "Manipur":              {"lat": 24.66, "lon": 93.91, "base": 48,  "v": 18, "cities": ["Imphal", "Churachandpur", "Thoubal"]},
    "Nagaland":             {"lat": 26.16, "lon": 94.56, "base": 38,  "v": 15, "cities": ["Kohima", "Dimapur", "Mokokchung"]},
    "Meghalaya":            {"lat": 25.47, "lon": 91.37, "base": 35,  "v": 14, "cities": ["Shillong", "Tura", "Jowai"]},
    "Goa":                  {"lat": 15.30, "lon": 74.12, "base": 45,  "v": 16, "cities": ["Panaji", "Margao", "Vasco da Gama"]},
    "Ladakh":               {"lat": 34.15, "lon": 77.58, "base": 25,  "v": 10, "cities": ["Leh", "Kargil"]},
    "Arunachal Pradesh":    {"lat": 28.22, "lon": 94.73, "base": 28,  "v": 11, "cities": ["Itanagar", "Naharlagun", "Pasighat"]},
    "Mizoram":              {"lat": 23.16, "lon": 92.94, "base": 30,  "v": 11, "cities": ["Aizawl", "Lunglei", "Champhai"]},
    "Sikkim":               {"lat": 27.53, "lon": 88.51, "base": 22,  "v": 9,  "cities": ["Gangtok", "Namchi", "Gyalshing"]},
    "Andaman & Nicobar":    {"lat": 11.74, "lon": 92.66, "base": 20,  "v": 8,  "cities": ["Port Blair", "Car Nicobar"]},
    "Lakshadweep":          {"lat": 10.57, "lon": 72.64, "base": 18,  "v": 7,  "cities": ["Kavaratti", "Agatti"]},
}

# CPCB 6-category AQI scale (colors align with index.html AQI_CONFIG)
AQI_SCALE: list[dict[str, Any]] = [
    {"min": 0,   "max": 50,  "label": "Good",         "color": "#00b050"},
    {"min": 51,  "max": 100, "label": "Satisfactory", "color": "#7dc242"},
    {"min": 101, "max": 200, "label": "Moderate",     "color": "#f5c400"},
    {"min": 201, "max": 300, "label": "Poor",         "color": "#ff7300"},
    {"min": 301, "max": 400, "label": "Very Poor",    "color": "#e53935"},
    {"min": 401, "max": 500, "label": "Severe",       "color": "#9b0000"},
]

SEASONAL_FACTORS = (
    1.35,  # Jan
    1.20,  # Feb
    1.00,  # Mar
    0.85,  # Apr
    0.90,  # May
    0.80,  # Jun
    0.75,  # Jul
    0.78,  # Aug
    0.88,  # Sep
    1.10,  # Oct
    1.40,  # Nov
    1.45,  # Dec
)

SIMULATION_DISCLAIMER = (
    "Simulated demo data only (rule-based heuristics). "
    "Not real CPCB sensor readings, not a trained Random Forest model, and no AI integration."
)

MODEL_METADATA = {
    "type": "heuristic_simulation",
    "ml_trained": False,
    "ai_enabled": False,
    "data_source": "simulated_demo",
    "description": (
        "Deterministic time-bucketed heuristic simulation using baseline state levels, "
        "monthly seasonal weights, and diurnal traffic/dispersion multipliers."
    ),
}

_STATE_LOOKUP = {name.lower(): name for name in STATES}


def resolve_state_name(name: str) -> str | None:
    """Resolve a state/UT name case-insensitively to its canonical key."""
    if not name:
        return None
    cleaned = name.strip()
    if cleaned in STATES:
        return cleaned
    return _STATE_LOOKUP.get(cleaned.lower())


def get_aqi_category(aqi: int) -> dict[str, Any]:
    """Return CPCB AQI category dictionary for a numeric AQI value."""
    for cat in AQI_SCALE:
        if cat["min"] <= aqi <= cat["max"]:
            return cat
    return AQI_SCALE[-1]


def _seeded_rng(*parts: object) -> random.Random:
    """Create a deterministic RNG per state and time bucket so endpoints stay consistent."""
    key = "|".join(str(p) for p in parts)
    digest = hashlib.sha256(key.encode("utf-8")).digest()
    seed = int.from_bytes(digest[:8], "big")
    return random.Random(seed)


def _season_factor(month: int) -> float:
    return SEASONAL_FACTORS[max(0, min(11, month - 1))]


def _hour_factor(hour: int) -> float:
    if 6 <= hour <= 9:
        return 1.25
    if 17 <= hour <= 20:
        return 1.20
    if hour <= 5:
        return 0.85
    return 1.00


def _day_factor(weekday: int) -> float:
    # Monday=0 .. Sunday=6; slightly lower traffic on weekends
    return 0.90 if weekday >= 5 else 1.00


def _simulate_aqi(state_name: str, when: datetime, variability_scale: float = 1.0) -> int:
    """Compute a simulated AQI value using rule-based seasonal/hourly heuristics."""
    meta = STATES[state_name]
    bucket = when.strftime("%Y%m%d%H")
    rng = _seeded_rng("aqi", state_name, bucket)
    sf = _season_factor(when.month)
    hf = _hour_factor(when.hour)
    df = _day_factor(when.weekday())
    jitter = rng.uniform(-1.0, 1.0) * meta["v"] * 0.22 * variability_scale
    raw = meta["base"] * sf * hf * df + jitter
    return int(round(max(5, min(500, raw))))


def _simulate_pollutants(aqi: int, rng: random.Random) -> dict[str, float]:
    """Derive simulated pollutant concentrations proportional to AQI.

    Uses ASCII keys ('PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3', 'NH3')
    expected by index.html.
    """
    def jitter() -> float:
        return rng.uniform(-0.15, 0.15)

    pm25 = max(2.0, round(aqi * 0.38 * (1.0 + jitter()), 1))
    pm10 = max(5.0, round(pm25 * 1.75 * (1.0 + jitter()), 1))
    no2 = max(1.0, round(aqi * 0.14 * (1.0 + jitter()), 1))
    so2 = max(1.0, round(aqi * 0.07 * (1.0 + jitter()), 1))
    co = max(0.1, round(aqi * 0.018 * (1.0 + jitter()), 2))
    o3 = max(5.0, round(max(5.0, 85.0 - aqi * 0.09 + rng.uniform(-12.0, 12.0)), 1))
    nh3 = max(0.5, round(aqi * 0.045 * (1.0 + jitter()), 1))
    return {
        "PM2.5": pm25,
        "PM10": pm10,
        "NO2": no2,
        "SO2": so2,
        "CO": co,
        "O3": o3,
        "NH3": nh3,
    }


def _simulate_weather(state_name: str, when: datetime, rng: random.Random) -> dict[str, float]:
    """Compute plausible simulated weather metrics from latitude, month, and hour."""
    lat = STATES[state_name]["lat"]
    # Seasonal baseline temperature adjusted by latitude and time of day
    month_angle = ((when.month - 5) / 12.0) * 2.0 * math.pi
    seasonal_temp = 27.0 + 7.5 * math.cos(month_angle) - max(0.0, lat - 20.0) * 0.45
    diurnal_temp = 4.5 * math.sin(((when.hour - 9) / 24.0) * 2.0 * math.pi)
    temperature = round(max(2.0, min(46.0, seasonal_temp + diurnal_temp + rng.uniform(-1.5, 1.5))), 1)

    humidity = round(max(20.0, min(92.0, 62.0 - diurnal_temp * 2.2 + rng.uniform(-8.0, 8.0))), 1)
    wind_speed = round(max(1.5, min(28.0, 8.5 + rng.uniform(-4.0, 7.0))), 1)
    return {
        "temperature": temperature,
        "humidity": humidity,
        "wind_speed": wind_speed,
    }


def _build_state_snapshot(state_name: str, when: datetime) -> dict[str, Any]:
    meta = STATES[state_name]
    aqi = _simulate_aqi(state_name, when)
    cat = get_aqi_category(aqi)
    rng = _seeded_rng("detail", state_name, when.strftime("%Y%m%d%H"))
    pollutants = _simulate_pollutants(aqi, rng)
    weather = _simulate_weather(state_name, when, rng)
    return {
        "aqi": aqi,
        "category": cat["label"],
        "color": cat["color"],
        "lat": meta["lat"],
        "lon": meta["lon"],
        "cities": list(meta["cities"]),
        "pollutants": pollutants,
        "temperature": weather["temperature"],
        "humidity": weather["humidity"],
        "wind_speed": weather["wind_speed"],
        "is_simulated": True,
    }


def get_all_states(now: datetime | None = None) -> dict[str, Any]:
    """Return simulated current AQI snapshots and summary for all 36 states & UTs."""
    now = now or datetime.now()
    states_payload: dict[str, dict[str, Any]] = {}
    for name in STATES:
        states_payload[name] = _build_state_snapshot(name, now)

    aqi_items = [(name, data["aqi"]) for name, data in states_payload.items()]
    most_polluted = max(aqi_items, key=lambda x: x[1])[0]
    cleanest = min(aqi_items, key=lambda x: x[1])[0]
    aqi_values = [val for _, val in aqi_items]

    return {
        "is_simulated": True,
        "data_source": "simulated_demo",
        "model_info": MODEL_METADATA,
        "disclaimer": SIMULATION_DISCLAIMER,
        "generated_at": now.isoformat(timespec="seconds"),
        "states": states_payload,
        "summary": {
            "avg_aqi": int(round(sum(aqi_values) / len(aqi_values))),
            "max_aqi": max(aqi_values),
            "min_aqi": min(aqi_values),
            "most_polluted": most_polluted,
            "cleanest": cleanest,
            "total_states": len(states_payload),
        },
    }


def get_state_detail(state_name: str, now: datetime | None = None) -> dict[str, Any] | None:
    """Return simulated current snapshot, 24h history, 24h forecast, and 7-day outlook."""
    canonical = resolve_state_name(state_name)
    if canonical is None:
        return None

    now = now or datetime.now()
    current = _build_state_snapshot(canonical, now)

    # Past 24 hours (-23h .. 0h)
    historical_24h: list[dict[str, Any]] = []
    for offset in range(-23, 1):
        t = now + timedelta(hours=offset)
        aqi = _simulate_aqi(canonical, t, variability_scale=1.05)
        cat = get_aqi_category(aqi)
        historical_24h.append({
            "hour": t.strftime("%H:00"),
            "aqi": aqi,
            "category": cat["label"],
            "color": cat["color"],
        })

    # Next 24 hours (0h .. +24h)
    forecast_24h: list[dict[str, Any]] = []
    for h in range(0, 25):
        t = now + timedelta(hours=h)
        aqi = current["aqi"] if h == 0 else _simulate_aqi(canonical, t, variability_scale=1.05)
        cat = get_aqi_category(aqi)
        rng = _seeded_rng("f24", canonical, t.strftime("%Y%m%d%H"))
        weather = _simulate_weather(canonical, t, rng)
        forecast_24h.append({
            "h": h,
            "hour": t.strftime("%H:00"),
            "label": "Now" if h == 0 else f"+{h}h",
            "aqi": aqi,
            "category": cat["label"],
            "color": cat["color"],
            "temperature": weather["temperature"],
            "humidity": weather["humidity"],
        })

    # 7-day simulated outlook
    forecast_7day: list[dict[str, Any]] = []
    for d in range(0, 7):
        day_dt = now + timedelta(days=d)
        samples = [
            _simulate_aqi(canonical, day_dt.replace(hour=hr), variability_scale=1.1)
            for hr in (6, 9, 12, 15, 18, 21)
        ]
        avg_aqi = int(round(sum(samples) / len(samples)))
        cat = get_aqi_category(avg_aqi)
        forecast_7day.append({
            "day": "Today" if d == 0 else day_dt.strftime("%a"),
            "date": day_dt.strftime("%d %b"),
            "aqi": avg_aqi,
            "min": min(samples),
            "max": max(samples),
            "category": cat["label"],
            "color": cat["color"],
        })

    return {
        "name": canonical,
        "is_simulated": True,
        "data_source": "simulated_demo",
        "model_info": MODEL_METADATA,
        "disclaimer": SIMULATION_DISCLAIMER,
        "generated_at": now.isoformat(timespec="seconds"),
        "cities": list(STATES[canonical]["cities"]),
        "state": current,
        "forecast_24h": forecast_24h,
        "forecast_7day": forecast_7day,
        "historical_24h": historical_24h,
    }


def get_rankings(now: datetime | None = None) -> dict[str, Any]:
    """Return simulated polluted/cleanest rankings across all 36 states & UTs."""
    all_data = get_all_states(now)
    sorted_states = sorted(
        (
            {
                "name": name,
                "aqi": payload["aqi"],
                "category": payload["category"],
                "color": payload["color"],
                "pm25": payload["pollutants"]["PM2.5"],
                "pm10": payload["pollutants"]["PM10"],
            }
            for name, payload in all_data["states"].items()
        ),
        key=lambda item: item["aqi"],
        reverse=True,
    )
    return {
        "is_simulated": True,
        "data_source": "simulated_demo",
        "disclaimer": SIMULATION_DISCLAIMER,
        "generated_at": all_data["generated_at"],
        "most_polluted": sorted_states[:10],
        "cleanest": list(reversed(sorted_states[-10:])),
        "all_states": sorted_states,
    }
