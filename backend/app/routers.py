import os
from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException, Request
from app.config import APP_TODAY, GEMINI_MODEL
from app.schemas import (
    HealthResponse, DatasetMeta, ForecastResponse, BriefingResponse,
    BacktestResponse, ChatRequest, ChatResponse
)

router = APIRouter(prefix="/api", tags=["weather"])

def get_services(request: Request):
    return request.app.state

@router.get("/health", response_model=HealthResponse)
def health(request: Request):
    ds = request.app.state.data_store
    return HealthResponse(
        status="healthy",
        model=GEMINI_MODEL,
        dataset_first_date=ds.first_date,
        dataset_last_date=ds.last_date,
        as_of=ds.resolve_as_of(app_today_config=APP_TODAY),
        row_count=ds.row_count,
        last_change="2026-10-09 M1-M6 complete build"
    )

@router.get("/meta", response_model=DatasetMeta)
def get_meta(request: Request):
    ds = request.app.state.data_store
    demo_dates = [
        {"label": "Today (Dataset End)", "date": ds.last_date, "badge": "Current"},
        {"label": "August Monsoon Spell", "date": "2026-08-11", "badge": "Wet Week"},
        {"label": "September Peak Deluge", "date": "2026-09-15", "badge": "Heavy Rain"},
        {"label": "Pre-Monsoon Heat Wave", "date": "2026-05-02", "badge": "Heat Alert"}
    ]
    return DatasetMeta(
        first_date=ds.first_date,
        last_date=ds.last_date,
        row_count=ds.row_count,
        data_hash=ds.data_hash,
        default_as_of=ds.resolve_as_of(app_today_config=APP_TODAY),
        demo_suggested_dates=demo_dates,
        is_stale=False
    )

@router.get("/history")
def get_history(
    request: Request,
    as_of: Optional[str] = Query(None),
    days: int = Query(90, ge=1, le=365)
):
    ds = request.app.state.data_store
    resolved_as_of = ds.resolve_as_of(as_of, app_today_config=APP_TODAY)
    return ds.get_history(resolved_as_of, days=days)

@router.get("/stats/monthly")
def get_monthly_stats(request: Request, as_of: Optional[str] = Query(None)):
    ds = request.app.state.data_store
    resolved_as_of = ds.resolve_as_of(as_of, app_today_config=APP_TODAY)
    return ds.get_monthly_stats(resolved_as_of)

@router.get("/forecast", response_model=ForecastResponse)
def get_forecast(request: Request, as_of: Optional[str] = Query(None)):
    ds = request.app.state.data_store
    fc_service = request.app.state.forecast_service
    resolved_as_of = ds.resolve_as_of(as_of, app_today_config=APP_TODAY)
    return fc_service.get_forecast(resolved_as_of, force_refresh=False)

@router.post("/forecast/refresh", response_model=ForecastResponse)
def refresh_forecast(request: Request, as_of: Optional[str] = Query(None)):
    ds = request.app.state.data_store
    fc_service = request.app.state.forecast_service
    resolved_as_of = ds.resolve_as_of(as_of, app_today_config=APP_TODAY)
    return fc_service.get_forecast(resolved_as_of, force_refresh=True)

@router.get("/briefing", response_model=BriefingResponse)
def get_briefing(
    request: Request,
    as_of: Optional[str] = Query(None),
    commute: str = Query("car"),
    style: str = Query("casual")
):
    ds = request.app.state.data_store
    fc_service = request.app.state.forecast_service
    br_service = request.app.state.briefing_service
    resolved_as_of = ds.resolve_as_of(as_of, app_today_config=APP_TODAY)
    forecast = fc_service.get_forecast(resolved_as_of)
    return br_service.generate_briefing(forecast, resolved_as_of, commute=commute, style=style)

@router.get("/alerts")
def get_alerts(request: Request, as_of: Optional[str] = Query(None)):
    ds = request.app.state.data_store
    fc_service = request.app.state.forecast_service
    br_service = request.app.state.briefing_service
    resolved_as_of = ds.resolve_as_of(as_of, app_today_config=APP_TODAY)
    forecast = fc_service.get_forecast(resolved_as_of)
    briefing = br_service.generate_briefing(forecast, resolved_as_of)
    return briefing.get("alerts", [])

@router.get("/backtest", response_model=BacktestResponse)
def get_backtest(request: Request, as_of: Optional[str] = Query(None)):
    ds = request.app.state.data_store
    bt_service = request.app.state.backtest_service
    resolved_as_of = ds.resolve_as_of(as_of, app_today_config=APP_TODAY)
    return bt_service.run_backtest(resolved_as_of)

@router.post("/chat", response_model=ChatResponse)
def post_chat(request: Request, payload: ChatRequest):
    ds = request.app.state.data_store
    ch_service = request.app.state.chat_service
    resolved_as_of = ds.resolve_as_of(payload.as_of, app_today_config=APP_TODAY)
    messages = [m.model_dump() for m in payload.messages]
    return ch_service.chat(messages, resolved_as_of)
