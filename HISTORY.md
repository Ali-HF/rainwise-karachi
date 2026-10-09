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
| F-001 | Karachi Weather Seed Dataset & Extraction | data | done | M0 | M0 | 365 rows extracted from seed.md |
| F-002 | Data Validation & Startup Integrity Checks | backend | planned | M0 | M0 | Range, continuity, gap checks |
| F-003 | In-Memory DataStore & Aggregates | backend | planned | M0 | M0 | Pandas-based queries, strict no-leakage |
| F-004 | Meta & Historical Weather API (`/api/meta`, `/api/history`, `/api/stats/monthly`) | backend | planned | M0 | M0 | Core historical data endpoints |
| F-005 | Gemini Forecasting Engine (`/api/forecast`) | AI/backend | planned | M0 | M0 | Grounded 7-day forecast with reasoning |
| F-006 | Deterministic Climatology Fallback Forecast | backend | planned | M0 | M0 | Guaranteed uptime without API key |
| F-007 | Forecast File & Memory Caching + Rate-Limited Refresh | backend | planned | M0 | M0 | Persistent SHA1-based cache |
| F-008 | Deterministic Alert Engine | backend | planned | M0 | M0 | Threshold-based weather alerts |
| F-009 | Daily Briefing & Lifestyle Guidance (`/api/briefing`) | AI/backend | planned | M0 | M0 | Commute and wardrobe-tailored advice |
| F-010 | Grounded Chat with Function Calling Tools (`/api/chat`) | AI/backend | planned | M0 | M0 | Zero-hallucination assistant with tools |
| F-011 | Backtesting & Accuracy Metrics Engine (`/api/backtest`) | backend | planned | M0 | M0 | MAE temp/rain against actuals |
| F-012 | Next.js Responsive Dashboard & Hero Overview | frontend | in progress | M0 | M0 | App Router, Tailwind, modern weather UI |
| F-013 | Interactive 7-Day Forecast Cards & Expandable Details | frontend | planned | M0 | M0 | Visual condition, rain %, temps |
| F-014 | Historical & Forecast Recharts Visualizations | frontend | planned | M0 | M0 | 90-day rainfall, temps, monthly bars |
| F-015 | In-App & Browser Notification System | frontend | planned | M0 | M0 | Unread bell, Web Notification API, quiet hours |
| F-016 | Interactive Grounded Chat Panel | frontend | planned | M0 | M0 | Data chips, starter chips, suggestions |
| F-017 | Demo Date Picker & Time-Travel Mode | frontend | planned | M0 | M0 | Preset wet/heat weeks and backtest view |
| F-018 | Settings Dialog & Local Preferences | frontend | planned | M0 | M0 | Commute, wardrobe, dark/light theme |

---

## Part 2: Change Log

### [2026-10-09 21:22] M0 — Project Scaffolding & Initial Setup
- Type: added
- Features: F-001, F-012
- What changed: Initialized git repository, linked to GitHub (`Ali-HF/rainwise-karachi`), extracted seed dataset (365 rows) to `backend/data/karachi_weather.csv`, configured virtual environment and dependencies, and initiated Next.js App Router scaffolding.
- Files touched: `.gitignore`, `backend/requirements.txt`, `backend/data/karachi_weather.csv`, `HISTORY.md`
- Why: Milestone 0 foundation and setup according to PRD §14.
- Verified by: Python dataset inspection script verifying 365 rows (2025-10-10 to 2026-10-09).
- Known issues / follow-ups: pip installation and create-next-app currently completing in background.
