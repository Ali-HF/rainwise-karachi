import pytest
import pandas as pd
from app.config import DATA_PATH, ALERT_THRESHOLDS
from app.data_store import DataStore, DataValidationError
from app.alert_engine import AlertEngine
from app.context_builder import ContextBuilder
from app.forecast_service import ForecastService
from app.gemini_client import GeminiClient
from app.cache import CacheManager
from app.chat_service import ChatService

@pytest.fixture
def data_store():
    return DataStore(DATA_PATH)

def test_seed_facts(data_store):
    assert data_store.row_count == 365
    assert data_store.first_date == "2025-10-10"
    assert data_store.last_date == "2026-10-09"
    
    # Total rainfall ~ 338.4 mm
    total_rain = round(float(data_store.df["rainfall_mm"].sum()), 1)
    assert abs(total_rain - 338.4) < 0.2

    # Rain days (>= 1 mm) == 31
    rain_days = int((data_store.df["rainfall_mm"] >= 1.0).sum())
    assert rain_days == 31

    # August 2026 total ~ 150.1 mm
    aug = data_store.get_period_stats("2026-08-01", "2026-08-31", data_store.last_date)
    assert abs(aug["rainfall_total_mm"] - 150.1) < 0.1
    assert aug["rain_days"] == 10

    # Hottest day 2026-05-06
    max_temp_idx = data_store.df["temp_max_c"].idxmax()
    assert data_store.df.loc[max_temp_idx, "date"] == "2026-05-06"
    assert data_store.df.loc[max_temp_idx, "temp_max_c"] == 41.7

def test_no_leakage_rule(data_store):
    as_of = "2026-08-11"
    sliced = data_store.get_slice(as_of)
    assert (sliced["date"] > as_of).sum() == 0
    assert sliced["date"].iloc[-1] == as_of

    # History endpoint check
    hist = data_store.get_history(as_of, days=90)
    for r in hist:
        assert r["date"] <= as_of

    # Context builder check
    ctx = ContextBuilder.for_forecast(data_store, as_of)
    assert ctx["as_of"] == as_of

def test_alert_engine_rules():
    # Day 0: rain prob >= 60 triggers RAIN_TOMORROW
    mock_days = [
        {"date": "2026-08-12", "rain_probability_pct": 65, "expected_rainfall_mm": 5.0, "temp_max_c": 32.0, "humidity_pct": 80, "wind_speed_kmh": 15.0},
        {"date": "2026-08-13", "rain_probability_pct": 75, "expected_rainfall_mm": 28.0, "temp_max_c": 31.0, "humidity_pct": 85, "wind_speed_kmh": 20.0},
        {"date": "2026-08-14", "rain_probability_pct": 20, "expected_rainfall_mm": 0.0, "temp_max_c": 39.0, "humidity_pct": 60, "wind_speed_kmh": 45.0},
        {"date": "2026-08-15", "rain_probability_pct": 10, "expected_rainfall_mm": 0.0, "temp_max_c": 36.0, "humidity_pct": 80, "wind_speed_kmh": 15.0},
    ]
    alerts = AlertEngine.evaluate(mock_days, "2026-08-11")
    codes = [a["code"] for a in alerts]
    assert "RAIN_TOMORROW" in codes
    assert "RAIN_THIS_WEEK" in codes
    assert "HEAVY_RAIN" in codes
    assert "HEAT" in codes
    assert "STRONG_WIND" in codes
    assert "MUGGY" in codes

def test_fallback_forecast(data_store):
    cache = CacheManager()
    client = GeminiClient(api_key="") # Unconfigured
    service = ForecastService(data_store, client, cache)
    fc = service.get_forecast("2026-08-11")
    assert fc["source"] == "fallback"
    assert len(fc["days"]) == 7
    for d in fc["days"]:
        assert 0 <= d["rain_probability_pct"] <= 100
        assert d["temp_max_c"] >= d["temp_min_c"]
        assert d["confidence"] in ["low", "medium"]

def test_chat_tool_arithmetic(data_store):
    cache = CacheManager()
    client = GeminiClient(api_key="")
    fc_svc = ForecastService(data_store, client, cache)
    chat_svc = ChatService(data_store, client, fc_svc)

    # August test
    resp = chat_svc.chat([{"role": "user", "content": "How much did it rain in August?"}], "2026-10-09")
    assert "150.1" in resp["answer"]
    assert any(u["tool"] == "get_period_stats" for u in resp["data_used"])

    # Hottest day test
    resp_hot = chat_svc.chat([{"role": "user", "content": "When was the hottest day?"}], "2026-10-09")
    assert "2026-05-06" in resp_hot["answer"]
    assert "41.7" in resp_hot["answer"]

    # Off-topic refusal test
    resp_off = chat_svc.chat([{"role": "user", "content": "Who won the cricket match?"}], "2026-10-09")
    assert "cricket" in resp_off["answer"].lower() or "sports" in resp_off["answer"].lower()
