# Architectural Decisions & Model Choices

This document logs all key decisions made where the PRD was flexible or left choices open.

## AD-001: Chosen Gemini Model
- **Choice**: `gemini-2.5-flash` (with configurable fallback via `GEMINI_MODEL` environment variable, defaulting to `gemini-2.5-flash`).
- **Rationale**: In the Gemini 2.5 series, `gemini-2.5-flash` offers state-of-the-art fast structured outputs (`response_schema`), native tool/function calling support, and low latency critical for responsive weather forecasts and chat.
- **Reference**: PRD §0.4 and §12.

## AD-002: In-Memory & File Cache Architecture
- **Choice**: Dual-layer caching. In-memory dictionary for fast retrieval, backed by serialized JSON files in `backend/cache/`.
- **Key Scheme**: `sha1(f"{as_of}:{data_hash}:{model}:{prompt_version}:{profile_hash}")`.
- **Rationale**: Guarantees zero redundant Gemini API consumption across server restarts during local testing or demo presentations.

## AD-003: Climatology Fallback Strategy
- **Choice**: Analog matching on historical dataset window `(date - 365 days ± 7 days)`.
- **Rationale**: Karachi has marked seasonality (monsoon peaks in July–September, arid winters). Looking at the exact calendar window from the prior year provides grounded, plausible baselines without hallucinations.

## AD-004: Frontend State & API Proxy
- **Choice**: Next.js App Router with rewrites in `next.config.js` forwarding `/api/:path*` to `http://localhost:8000/api/:path*`.
- **Rationale**: Keeps backend URL private, eliminates cross-origin issues in development, and simplifies client-side fetch calls.
