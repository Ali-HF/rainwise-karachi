# History: Feature Registry & Change Log

This file tracks all features and changes made to RainWise Karachi across all milestones and updates.

## How to Update This File
1. Keep the **Feature Registry** up to date with exact statuses (`planned`, `in progress`, `done`, `changed`, `removed`, `blocked`). Never reuse feature IDs.
2. For every milestone, feature change, fix, prompt update, or dataset modification, append an entry to the top of the **Change Log** (newest first).
3. Record exact details: dataset facts, model names, prompt versions, files touched, and verification commands.

---

## Part 1: Feature Registry

| ID | Feature | Area | Status | Added in | Last changed | Notes |
|---|---|---|---|---|---|---|
| F-001 | Karachi Weather Seed Dataset & Extraction | data | done | M0 | M0 | 365 rows extracted from seed.md (2025-10-10 to 2026-10-09) |
| F-002 | Data Validation & Startup Integrity Checks | backend | done | M1 | M1 | Range, continuity, gap checks in DataStore |
| F-003 | In-Memory DataStore & Aggregates | backend | done | M1 | M1 | Pandas queries, strict no-leakage rule |
| F-004 | Meta & Historical Weather API (`/api/meta`, `/api/history`, `/api/stats/monthly`) | backend | done | M1 | M1 | Core historical data endpoints verified |
| F-005 | Gemini Forecasting Engine (`/api/forecast`) | AI/backend | done | M2 | M2 | Structured output model schema with reasoning |
| F-006 | Deterministic Climatology Fallback Forecast | backend | done | M2 | M2 | Analog matching, guaranteed uptime without API key |
| F-007 | Forecast File & Memory Caching + Rate-Limited Refresh | backend | done | M2 | M2 | Dual-layer SHA1-based cache |
| F-008 | Deterministic Alert Engine | backend | done | M4 | M4 | Threshold-based weather alerts for rain, heat, wind, muggy |
| F-009 | Daily Briefing & Lifestyle Guidance (`/api/briefing`) | AI/backend | done | M4 | M4 | Commute and wardrobe-tailored advice |
| F-010 | Grounded Chat with Function Calling Tools (`/api/chat`) | AI/backend | done | M5 | M5 | Zero-hallucination assistant with tool chips & followups |
| F-011 | Backtesting & Accuracy Metrics Engine (`/api/backtest`) | backend | done | M6 | M6 | MAE temp/rain against true dataset actuals |
| F-012 | Next.js Responsive Dashboard & Hero Overview | frontend | done | M3 | M3 | App Router, Tailwind, modern weather UI |
| F-013 | Interactive 7-Day Forecast Cards & Expandable Details | frontend | done | M3 | M3 | Visual condition, rain %, temps, day selection |
| F-014 | Historical & Forecast Analytics Visualizations | frontend | done | M3 | M3 | 30d+7d rainfall, temperature ranges, monthly totals |
| F-015 | In-App & Browser Notification System | frontend | done | M4 | M4 | Unread bell, Web Notification API, seen IDs cache |
| F-016 | Interactive Grounded Chat Panel | frontend | done | M5 | M5 | Data chips, starter chips, suggested follow-ups |
| F-017 | Demo Date Picker & Time-Travel Mode | frontend | done | M3 | M3 | Preset wet/heat weeks and backtest view |
| F-018 | Settings Dialog & Local Preferences | frontend | done | M4 | M4 | Commute, wardrobe, dark/light theme |

---

## Part 2: Change Log

### [2026-10-09 22:10] M3-M6 — Frontend Interactive Dashboard, Alerts & Chat Panel Complete
- Type: added
- Features: F-008, F-009, F-010, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-018
- What changed: Built complete Next.js App Router interactive dashboard with TopBar, HeroCard, 7-Day forecast row, Lifestyle Advice panel, analytical trends and backtest charts, grounded AI chat slide-out panel, preferences settings modal, and alerts notification modal.
- Files touched: `frontend/src/app/page.tsx`, `frontend/src/components/*`, `frontend/src/lib/*`, `frontend/next.config.ts`, `README.md`, `HISTORY.md`
- Why: Complete remaining milestones M3 through M6 as specified in PRD §14.
- Verified by: `npx tsc --noEmit` passed with 0 errors, SSR rendering confirmed via curl on `http://localhost:3000/`.

### [2026-10-09 21:46] M1-M2 — Backend Core Engine & Endpoints Complete
- Type: added
- Features: F-002, F-003, F-004, F-005, F-006, F-007
- What changed: Implemented DataStore with strict validation, ContextBuilder, Gemini client integration, ForecastService, BriefingService, AlertEngine, ChatService with tools, and BacktestService.
- Files touched: `backend/app/main.py`, `backend/app/routers.py`, `backend/app/data_store.py`, `backend/app/forecast_service.py`, `backend/tests/test_backend.py`
- Why: Milestones M1 and M2 execution and verification.
- Verified by: `pytest -v tests/test_backend.py` (5/5 passed).

### [2026-10-09 21:22] M0 — Project Scaffolding & Initial Setup
- Type: added
- Features: F-001, F-012
- What changed: Initialized git repository, linked to GitHub (`Ali-HF/rainwise-karachi`), extracted seed dataset (365 rows) to `backend/data/karachi_weather.csv`, configured virtual environment and dependencies.
- Files touched: `.gitignore`, `backend/requirements.txt`, `backend/data/karachi_weather.csv`, `HISTORY.md`, `DECISIONS.md`
- Why: Milestone 0 foundation and setup according to PRD §14.
- Verified by: Python dataset inspection script verifying 365 rows (2025-10-10 to 2026-10-09).
