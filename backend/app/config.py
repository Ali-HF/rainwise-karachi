import os
from pathlib import Path
from dotenv import load_dotenv

# Base paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
CACHE_DIR = BASE_DIR / "cache"
PROMPTS_DIR = BASE_DIR / "prompts"

# Ensure directories exist
DATA_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)
PROMPTS_DIR.mkdir(parents=True, exist_ok=True)

# Load backend/.env
load_dotenv(BASE_DIR / ".env")

# Settings
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
DATA_PATH = os.getenv("DATA_PATH", str(DATA_DIR / "karachi_weather.csv"))
APP_TODAY = os.getenv("APP_TODAY", "dataset_end").strip()
FORECAST_TTL_HOURS = int(os.getenv("FORECAST_TTL_HOURS", "6"))
GEMINI_TIMEOUT_SECONDS = int(os.getenv("GEMINI_TIMEOUT_SECONDS", "30"))
CORS_ORIGINS = [orig.strip() for orig in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if orig.strip()]
PROMPT_VERSION = os.getenv("PROMPT_VERSION", "v1.0").strip()

# Alert Thresholds (PRD §7.5)
ALERT_THRESHOLDS = {
    "RAIN_TOMORROW_PROB_PCT": 60,
    "RAIN_TOMORROW_RAIN_MM": 2.0,
    "RAIN_THIS_WEEK_PROB_PCT": 70,
    "HEAVY_RAIN_MM": 25.0,
    "HEAT_TEMP_C": 38.0,
    "HEAT_EXTREME_TEMP_C": 40.0,
    "STRONG_WIND_KMH": 40.0,
    "MUGGY_TEMP_C": 35.0,
    "MUGGY_HUMIDITY_PCT": 75,
}
