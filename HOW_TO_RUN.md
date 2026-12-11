# AQI India — How to Run (Setup & Commands)

> **Note:** This project uses **simulated heuristic AQI data** (`ml/aqi_model.py`) for demonstration purposes (no live CPCB sensor feed and no trained Random Forest model). Live AI health analysis works when you provide your own API key (`GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY`); otherwise it automatically runs in rule-based fallback mode.

---

## 1. Extract & Open Project Folder

Unzip the project archive and open a terminal inside the project directory:

```bash
cd projectaqi
```

---

## 2. First-Time Setup (Install Dependencies)

Make sure **Python 3.10+** is installed, then create a virtual environment and install packages from `requirements.txt`.

### macOS / Linux
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Windows (PowerShell)
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

*(If `.venv` is already present on the same Mac, you can run `.venv/bin/python run.py` directly without reinstalling.)*

---

## 3. Run the Application

### Option A — Run with Live AI (Gemini API Key)

Replace `your_api_key` with your actual API key:

**macOS / Linux:**
```bash
GEMINI_API_KEY="your_api_key" python3 run.py
```
*(Or using the virtual environment Python directly:)*
```bash
GEMINI_API_KEY="your_api_key" .venv/bin/python run.py
```

**Windows (PowerShell):**
```powershell
$env:GEMINI_API_KEY="your_api_key"
python run.py
```

**Windows (Command Prompt / CMD):**
```cmd
set GEMINI_API_KEY=your_api_key
python run.py
```

*(Optional: You can also use `OPENAI_API_KEY="your_api_key"` or `ANTHROPIC_API_KEY="your_api_key"`, or force a specific model with `AI_MODEL="gemini-2.5-flash-lite"`.)*

---

### Option B — Run without API Key (Rule-Based Fallback Mode)

**macOS / Linux:**
```bash
python3 run.py
```
*(Or `.venv/bin/python run.py`)*

**Windows:**
```powershell
python run.py
```

---

## 4. Open in Browser

Look at the URL printed in the terminal when the server starts:
- Usually `http://localhost:5000`
- On macOS, if port `5000` is occupied by AirPlay Receiver (`ControlCenter`), `run.py` automatically switches to `http://localhost:5001` (or the next free port).

Useful routes:
- Dashboard: `http://localhost:5000` (or `:5001`)
- Health & AI status: `http://localhost:5000/api/health`
- All states JSON: `http://localhost:5000/api/states`

Press **`Ctrl + C`** in the terminal to stop the server.

---

## 5. Tip Before Making the ZIP

Before zipping the folder to share, you can exclude `.venv/` and `__pycache__/` to keep the archive small and portable across computers.
