from __future__ import annotations
from datetime import date as dt_date, datetime
from typing import List, Literal, Optional, Any, Dict
from pydantic import BaseModel, Field

# --- History / Data schemas ---

class WeatherRow(BaseModel):
    date: str
    temp_max_c: float
    temp_min_c: float
    humidity_pct: int
    pressure_hpa: float
    wind_speed_kmh: float
    cloud_cover_pct: int
    rainfall_mm: float

class MonthlyStat(BaseModel):
    month: str
    rainfall_total_mm: float
    rain_days: int
    avg_temp_max_c: float
    avg_temp_min_c: float
    avg_humidity_pct: float
    avg_wind_speed_kmh: float

class DatasetMeta(BaseModel):
    city: str = "Karachi, Pakistan"
    coordinates: str = "24.8607 N, 67.0011 E"
    first_date: str
    last_date: str
    row_count: int
    data_hash: str
    default_as_of: str
    demo_suggested_dates: List[Dict[str, str]]
    is_stale: bool = False

# --- Forecast schemas (PRD §7.3) ---

class ForecastDay(BaseModel):
    date: str
    rain_probability_pct: int = Field(ge=0, le=100)
    expected_rainfall_mm: float = Field(ge=0.0, le=500.0)
    rain_intensity: Literal["none", "light", "moderate", "heavy"]
    temp_max_c: float
    temp_min_c: float
    humidity_pct: int = Field(ge=0, le=100)
    wind_speed_kmh: float = Field(ge=0.0)
    condition: Literal["clear", "partly_cloudy", "cloudy", "humid", "light_rain", "rain", "heavy_rain", "windy", "hot"]
    confidence: Literal["low", "medium"]
    reasoning: str = Field(max_length=250)

class ForecastResponse(BaseModel):
    as_of: str
    source: Literal["gemini", "fallback"] = "gemini"
    generated_at: str
    cached: bool = False
    days: List[ForecastDay]
    week_summary: str
    data_limitations: str

# --- Briefing & Advice schemas (PRD §7.4) ---

class OutfitAdvice(BaseModel):
    top: str
    bottom: str
    footwear: str
    accessories: List[str]
    fabric_tip: str

class DayAdvice(BaseModel):
    date: str
    outfit: OutfitAdvice
    rain_gear: Literal["none", "carry_umbrella", "raincoat_and_waterproof_shoes"]
    commute_tip: str
    outdoor_rating: Literal["good", "okay", "avoid"]
    outdoor_note: str
    health_tip: str

class AlertText(BaseModel):
    alert_id: str
    title: str
    body: str

class AlertItem(BaseModel):
    id: str
    code: str
    severity: Literal["low", "medium", "high"]
    date: str
    title: str
    body: str
    facts: Dict[str, Any]

class BriefingResponse(BaseModel):
    as_of: str
    commute: str
    style: str
    morning_summary: str
    advice: List[DayAdvice]
    pack_list: List[str]
    alerts: List[AlertItem]
    generated_at: str

# --- Backtest schemas (PRD §8) ---

class BacktestDayComparison(BaseModel):
    date: str
    forecast_rain_mm: float
    actual_rain_mm: float
    forecast_rain_prob: int
    forecast_temp_max: float
    actual_temp_max: float
    forecast_temp_min: float
    actual_temp_min: float
    rain_hit: bool

class BacktestResponse(BaseModel):
    as_of: str
    available: bool
    days_compared: int
    metrics: Optional[Dict[str, float]] = None
    days: List[BacktestDayComparison] = []
    message: Optional[str] = None

# --- Chat schemas (PRD §7.7) ---

class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str

class ToolInvocation(BaseModel):
    tool: str
    args: Dict[str, Any]

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    as_of: Optional[str] = None

class ChatResponse(BaseModel):
    answer: str
    data_used: List[ToolInvocation] = []
    suggested_followups: List[str] = []

# --- System & Health schemas ---

class HealthResponse(BaseModel):
    status: str
    model: str
    dataset_first_date: str
    dataset_last_date: str
    as_of: str
    row_count: int
    last_change: str = "2026-10-09 M0"

class ErrorDetail(BaseModel):
    code: str
    message: str

class ErrorResponse(BaseModel):
    error: ErrorDetail
