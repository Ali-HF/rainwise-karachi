import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import DATA_PATH, CORS_ORIGINS
from app.data_store import DataStore, DataValidationError
from app.gemini_client import GeminiClient
from app.cache import CacheManager
from app.forecast_service import ForecastService
from app.briefing_service import BriefingService
from app.backtest import BacktestService
from app.chat_service import ChatService
from app.routers import router

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("rainwise")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing RainWise Karachi Backend...")
    try:
        data_store = DataStore(DATA_PATH)
        logger.info(f"Loaded {data_store.row_count} rows from {DATA_PATH} ({data_store.first_date} to {data_store.last_date})")
    except DataValidationError as e:
        logger.critical(f"FATAL: Weather dataset failed integrity checks: {e}")
        raise RuntimeError(f"Startup aborted: {e}")

    gemini_client = GeminiClient()
    cache_manager = CacheManager()
    forecast_service = ForecastService(data_store, gemini_client, cache_manager)
    briefing_service = BriefingService(gemini_client)
    backtest_service = BacktestService(data_store, forecast_service)
    chat_service = ChatService(data_store, gemini_client, forecast_service)

    # Attach to app state
    app.state.data_store = data_store
    app.state.gemini_client = gemini_client
    app.state.cache_manager = cache_manager
    app.state.forecast_service = forecast_service
    app.state.briefing_service = briefing_service
    app.state.backtest_service = backtest_service
    app.state.chat_service = chat_service

    yield
    logger.info("Shutting down RainWise Karachi Backend.")

app = FastAPI(
    title="RainWise Karachi API",
    description="AI Rainfall Forecast & Grounded Weather Assistant for Karachi, Pakistan",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS if CORS_ORIGINS else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Error handling
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error processing {request.url.path}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"error": {"code": "INTERNAL_SERVER_ERROR", "message": str(exc)}}
    )

app.include_router(router)
