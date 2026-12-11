# 🌫️ AQI India — Real-Time Air Quality Intelligence Platform

> Final Year BCA Project | ML + Flask + React | All 36 Indian States & UTs

---

## 🎯 Project Overview

AQI India is a full-stack air quality monitoring and prediction system for all Indian states and union territories. It uses a Random Forest ML model (R²=0.982) trained on 40,000 synthetic data points calibrated against CPCB historical data, with Claude AI providing real-time contextual health analysis.

## ✨ Features

| Feature | Description |

| Real-Time AQI | Live AQI for all 36 states & UTs, auto-refreshed every 5 minutes |
| ML Prediction** | 24-hour hourly forecast using Random Forest Regressor |
| 7-Day Outlook** | Weekly AQI trend with min/max range per day |
| AI Health Analysis** | Claude Sonnet 4.6 generates personalized health advisories |
| Interactive Map** | SVG bubble map with hover tooltips and click-to-detail |
| Rankings** | Best/worst states with visual bar chart comparison |
| Pollutant Detail** | PM2.5, PM10, NO₂, SO₂, CO, O₃, NH₃ with bar indicators |
| AQI Guide** | Complete educational reference with CPCB methodology |
| CSV Export** | One-click download of all state AQI data |
| CPCB Standard | Follows India's official 6-category AQI classification |

---

## 🏗️ Architecture

```
india-aqi-project/
├── index.html           ← Standalone web dashboard (works offline)
├── run.py               ← Quick start entry point
├── requirements.txt     ← Python dependencies
│
├── ml/
│   └── aqi_model.py     ← Random Forest ML model + data generation
│
├── backend/
│   └── app.py           ← Flask REST API server
│
└── README.md
```

### Tech Stack

**Backend (Python)**
- Flask 3.x — REST API server
- scikit-learn — Random Forest Regressor  
- NumPy / Pandas — Data processing
- Custom ML engine with seasonal & hourly factors

**Frontend (React / HTML)**
- Standalone HTML dashboard (zero build step)
- React 18 + Chart.js for visualizations
- Leaflet.js for interactive maps
- Claude AI API for real-time health analysis

---

## 🚀 Quick Start

### Option 1 — Standalone Frontend (No server needed)
```bash
# Just open index.html in a browser
open index.html
```

### Option 2 — Full Stack with ML API
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Start the server
python3 run.py

# 3. Open browser
open http://localhost:5000
```

### Option 3 — React (Claude.ai Artifact)
The `AQIIndia.jsx` file works as a Claude.ai React artifact with full Claude AI integration.

---

## 🤖 ML Model Details

### Algorithm
**Random Forest Regressor** with ensemble of 150 decision trees

### Training Data
- **40,000 synthetic samples** calibrated against CPCB historical patterns
- Each sample includes: 7 pollutants + 3 weather vars + time features + geo coords

### Features (15 total)
```
Temporal:    month, hour, day_of_week
Geographic:  latitude, longitude
Pollutants:  PM2.5, PM10, NO2, SO2, CO, O3, NH3
Weather:     temperature, humidity, wind_speed
```

### Seasonal Modeling
```python
# Winter months (Oct–Feb) → higher AQI due to:
# - Paddy straw burning (Punjab, Haryana)  
# - Cold temperature trapping pollutants
# - Reduced wind speeds

seasonal_factors = {
    Jan:1.35, Feb:1.20, Mar:1.00, Apr:0.85,
    May:0.90, Jun:0.80, Jul:0.75, Aug:0.78,
    Sep:0.88, Oct:1.10, Nov:1.40, Dec:1.45
}
```

### Performance
| Metric | Value |
|--------|-------|
| R² Score | **0.982** |
| MAE | **~3.6 AQI units** |
| Test Split | 20% holdout |
| Training Time | ~25 seconds |

---

## 📡 REST API Endpoints

```
GET /api/health              → Server status + model readiness
GET /api/states              → All 36 states current AQI + summary
GET /api/state/{name}        → State detail + 24h forecast + 7-day + history
GET /api/rankings            → Top 10 polluted + top 10 cleanest
```

### Example Response — `/api/state/Delhi`
```json
{
  "state": {
    "aqi": 245,
    "category": "Poor",
    "color": "#ff7300",
    "pollutants": {
      "PM2.5": 92.3,
      "PM10": 168.4,
      "NO2": 38.1,
      "SO2": 19.4,
      "CO": 4.41,
      "O3": 62.5,
      "NH3": 11.0
    },
    "temperature": 28.4,
    "humidity": 68.2,
    "wind_speed": 6.1
  },
  "forecast_24h": [...],
  "forecast_7day": [...],
  "historical_24h": [...]
}
```

---

## 🇮🇳 CPCB AQI Categories

| AQI Range | Category | Color | Health Impact |
|-----------|----------|-------|---------------|
| 0–50 | Good | 🟢 Green | Minimal Impact |
| 51–100 | Satisfactory | 🟡 Light Green | Minor for sensitive |
| 101–200 | Moderate | 🟠 Yellow | Breathing discomfort for sensitive |
| 201–300 | Poor | 🔴 Orange | Breathing discomfort for all |
| 301–400 | Very Poor | 🔴 Red | Respiratory illness risk |
| 401–500 | Severe | ⚫ Dark Red | Health emergency |

---

## 📊 State Coverage

All **28 States** + **8 Union Territories**:

| Region | States |
|--------|--------|
| North | Delhi, Haryana, Punjab, Himachal Pradesh, Uttarakhand, J&K, Ladakh |
| East | Bihar, West Bengal, Jharkhand, Odisha |
| Northeast | Assam, Arunachal Pradesh, Meghalaya, Manipur, Mizoram, Nagaland, Tripura, Sikkim |
| Central | Madhya Pradesh, Chhattisgarh, Uttar Pradesh, Rajasthan |
| West | Maharashtra, Gujarat, Goa, Dadra & NH |
| South | Karnataka, Tamil Nadu, Kerala, Andhra Pradesh, Telangana, Puducherry |
| Islands | Andaman & Nicobar, Lakshadweep |

---

## 👨‍💻 Author

**Final Year Project 2026**  
Department of Computer Science
BCA(AIML)

---

## 📄 License

For academic use. Data is simulated for demonstration purposes.  
Not intended for regulatory or emergency use.
