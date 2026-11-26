# RainWise Karachi — AI Rainfall Forecast & Weather Assistant

> **Educational & Learning Project**  
> Built with **Google Gemini API**, **FastAPI**, and **Next.js (App Router)**.  
> Grounded exclusively on a 365-day dataset for Karachi, Pakistan.

---

## Overview

RainWise Karachi is a single-city intelligent weather application that forecasts the next **7 days** of weather for Karachi (with rainfall as headline), using an annual historical dataset as its source of truth.

- **Zero Outside Hallucinations**: Grounded only in dataset records.
- **Python-Calculated Statistics**: Aggregations, counts, and extremes are verified in Python code.
- **Resilient Fallback**: Operates smoothly with an automatic Climatology fallback baseline when run without an API key.
- **Backtesting Evaluation**: Compare forecasted weather against actual historical observations for earlier dates.

---

## Architecture

- **Backend**: Python 3.13 / FastAPI, Pydantic v2, Pandas, `google-genai` SDK, Uvicorn (`http://localhost:8000`)
- **Frontend**: Next.js (App Router) + TypeScript, Tailwind CSS, Lucide Icons (`http://localhost:3000`)
- **API Proxy**: Next.js automatically rewrites `/api/*` to the FastAPI backend.

---

## Getting Started

### 1. Prerequisites
- Python 3.11+
- Node.js 18+ and npm

### 2. Backend Setup & Run

```bash
# Navigate to backend
cd backend

# Create virtual environment and activate
py -3.13 -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Add your Gemini API key to .env
# If left blank, the app seamlessly runs on the deterministic Climatology fallback engine!
copy .env.example .env

# Run FastAPI backend server
uvicorn app.main:app --port 8000
```

### 3. Frontend Setup & Run

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run Next.js dev server (with webpack flag on Windows)
npx next dev --webpack --port 3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Running Automated Tests

Run the backend test suite:
```bash
cd backend
venv\Scripts\python -m pytest -v tests/test_backend.py
```

All 5 core test suites will verify:
1. Seed dataset integrity (365 days, 338.4 mm total, Aug 150.1 mm, hottest day 2026-05-06).
2. Strict **No-Leakage** isolation (no records beyond `as_of`).
3. Deterministic Alert Engine boundaries.
4. Climatology fallback forecast consistency.
5. Grounded chat arithmetic accuracy.

---

## Demo Scenarios & Features

1. **Morning Outlook**: See tomorrow's headline condition, expected rainfall, temperature high/low, and AI briefing.
2. **Demo Date Picker ("Time-Travel")**:
   - Choose **August Monsoon Spell (2026-08-11)** to see wet weather alerts and rain gear recommendations.
   - Choose **Pre-Monsoon Heat Wave (2026-05-02)** to see high heat alerts.
3. **Backtesting View**: Switch to the **Backtest View** in the charts section to view MAE temperature and rainfall errors against actual recorded weather outcomes.
4. **Grounded AI Chat**: Ask questions like:
   - *"How much did it rain in August?"* -> Returns exact **150.1 mm** with source tool chip.
   - *"When was the hottest day?"* -> Returns **2026-05-06** (41.7°C).
   - Off-topic questions are politely redirected.

---

## Disclaimer

Demo project. Built on a synthetic dataset. Forecasts are AI-generated pattern estimates, not official records. For real weather warnings, follow the **Pakistan Meteorological Department (PMD)**.
