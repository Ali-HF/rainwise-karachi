import logging
import pandas as pd
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.schemas import ForecastResponse, ForecastDay
from app.context_builder import ContextBuilder
from app.gemini_client import GeminiClient
from app.cache import CacheManager
from app.config import PROMPT_VERSION, PROMPTS_DIR

logger = logging.getLogger(__name__)

class ForecastService:
    def __init__(self, data_store, gemini_client: GeminiClient, cache_manager: CacheManager):
        self.data_store = data_store
        self.gemini_client = gemini_client
        self.cache = cache_manager
        self.prompt_template = self._load_prompt_template()

    def _load_prompt_template(self) -> str:
        prompt_file = PROMPTS_DIR / "forecast.md"
        if prompt_file.exists():
            return prompt_file.read_text(encoding="utf-8")
        return ""

    def get_forecast(self, as_of: str, force_refresh: bool = False) -> Dict[str, Any]:
        cache_key = self.cache.generate_key(
            call_type="forecast",
            as_of=as_of,
            data_hash=self.data_store.data_hash,
            model_name=self.gemini_client.model if self.gemini_client.is_configured else "fallback",
            prompt_version=PROMPT_VERSION,
        )

        if not force_refresh:
            cached_result = self.cache.get(cache_key, is_fixed_date=True)
            if cached_result:
                cached_result["cached"] = True
                return cached_result

        # Try Gemini if client configured
        if self.gemini_client.is_configured:
            try:
                context = ContextBuilder.for_forecast(self.data_store, as_of)
                prompt = self.prompt_template.format(
                    as_of=as_of,
                    target_dates=context["target_dates"],
                    facts=context["facts"],
                    monthly_stats_table=context["monthly_stats_table"],
                    analog_rows_csv=context["analog_rows_csv"],
                    recent_rows_csv=context["recent_rows_csv"],
                    full_csv=context["full_csv"],
                )

                parsed_model = self.gemini_client.generate_structured(
                    prompt=prompt,
                    response_schema=ForecastResponse,
                    temperature=0.2,
                )

                if parsed_model:
                    validated_dict = self._post_validate_and_sanitize(parsed_model.model_dump(), as_of)
                    validated_dict["source"] = "gemini"
                    validated_dict["cached"] = False
                    self.cache.set(cache_key, validated_dict)
                    return validated_dict
            except Exception as e:
                logger.error(f"Error in Gemini forecast call: {e}, using fallback.")

        # Fallback Climatology Forecast (PRD §7.6)
        fallback_res = self.generate_fallback(as_of)
        fallback_res["source"] = "fallback"
        fallback_res["cached"] = False
        self.cache.set(cache_key, fallback_res)
        return fallback_res

    def generate_fallback(self, as_of: str) -> Dict[str, Any]:
        """
        Deterministic Climatology Fallback Forecast (PRD §7.6)
        For each target date D: take rows within +/- 3 days of (D - 365 days);
        average temps, humidity, wind;
        rain_probability = % of days in a +/- 7-day window with rain >= 1 mm;
        expected_rainfall_mm = mean daily rainfall in that window;
        confidence = 'low';
        reasoning = 'Climatology fallback: same period last year.'
        """
        as_of_dt = pd.to_datetime(as_of)
        history_df = self.data_store.get_slice(as_of)

        days_output = []
        for i in range(1, 8):
            target_dt = as_of_dt + pd.Timedelta(days=i)
            target_date_str = target_dt.strftime("%Y-%m-%d")

            # Center analog: 365 days ago
            analog_center = target_dt - pd.Timedelta(days=365)
            w3_start = (analog_center - pd.Timedelta(days=3)).strftime("%Y-%m-%d")
            w3_end = (analog_center + pd.Timedelta(days=3)).strftime("%Y-%m-%d")
            w7_start = (analog_center - pd.Timedelta(days=7)).strftime("%Y-%m-%d")
            w7_end = (analog_center + pd.Timedelta(days=7)).strftime("%Y-%m-%d")

            w3_slice = history_df[(history_df["date"] >= w3_start) & (history_df["date"] <= w3_end)]
            w7_slice = history_df[(history_df["date"] >= w7_start) & (history_df["date"] <= w7_end)]

            if not w3_slice.empty:
                t_max = round(float(w3_slice["temp_max_c"].mean()), 1)
                t_min = round(float(w3_slice["temp_min_c"].mean()), 1)
                hum = int(round(w3_slice["humidity_pct"].mean()))
                wind = round(float(w3_slice["wind_speed_kmh"].mean()), 1)
            else:
                # Default climatology Karachi norms if history hasn't reached 1 year ago
                t_max, t_min, hum, wind = 33.0, 24.0, 65, 12.0

            if not w7_slice.empty:
                rain_days_count = (w7_slice["rainfall_mm"] >= 1.0).sum()
                rain_prob = int(round((rain_days_count / len(w7_slice)) * 100))
                exp_rain = round(float(w7_slice["rainfall_mm"].mean()), 1)
            else:
                rain_prob, exp_rain = 10, 0.0

            # Determine intensity
            if exp_rain >= 20.0:
                intensity = "heavy"
                cond = "heavy_rain"
            elif exp_rain >= 5.0:
                intensity = "moderate"
                cond = "rain"
            elif exp_rain >= 1.0:
                intensity = "light"
                cond = "light_rain"
            else:
                intensity = "none"
                cond = "partly_cloudy" if hum > 60 else "clear"

            days_output.append({
                "date": target_date_str,
                "rain_probability_pct": min(max(rain_prob, 0), 100),
                "expected_rainfall_mm": max(0.0, exp_rain),
                "rain_intensity": intensity,
                "temp_max_c": max(t_max, t_min),
                "temp_min_c": min(t_max, t_min),
                "humidity_pct": min(max(hum, 0), 100),
                "wind_speed_kmh": max(0.0, wind),
                "condition": cond,
                "confidence": "low",
                "reasoning": "Climatology fallback: historical baseline from prior year.",
            })

        return {
            "as_of": as_of,
            "source": "fallback",
            "generated_at": datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
            "cached": False,
            "days": days_output,
            "week_summary": "7-day climatological outlook derived from historical dataset averages.",
            "data_limitations": "Deterministic baseline generated using one year of synthetic history.",
        }

    def _post_validate_and_sanitize(self, data: Dict[str, Any], as_of: str) -> Dict[str, Any]:
        """Post-validation rules according to PRD §7.3."""
        as_of_dt = pd.to_datetime(as_of)
        days = data.get("days", [])

        # Ensure exactly 7 days
        if len(days) != 7:
            logger.warning(f"Expected 7 days, received {len(days)}. Truncating or padding.")
            days = days[:7]

        sanitized_days = []
        for i, day in enumerate(days):
            expected_date = (as_of_dt + pd.Timedelta(days=i+1)).strftime("%Y-%m-%d")
            day["date"] = expected_date

            # Clamping
            day["rain_probability_pct"] = int(min(max(day.get("rain_probability_pct", 0), 0), 100))
            exp_mm = float(max(day.get("expected_rainfall_mm", 0.0), 0.0))
            day["expected_rainfall_mm"] = round(exp_mm, 1)

            t_max = float(day.get("temp_max_c", 30.0))
            t_min = float(day.get("temp_min_c", 22.0))
            if t_max < t_min:
                t_max, t_min = t_min, t_max
            day["temp_max_c"] = round(t_max, 1)
            day["temp_min_c"] = round(t_min, 1)

            day["humidity_pct"] = int(min(max(day.get("humidity_pct", 50), 0), 100))
            day["wind_speed_kmh"] = round(float(max(day.get("wind_speed_kmh", 10.0), 0.0)), 1)

            # Recompute intensity based on mm
            if exp_mm >= 20.0:
                day["rain_intensity"] = "heavy"
            elif exp_mm >= 5.0:
                day["rain_intensity"] = "moderate"
            elif exp_mm >= 1.0:
                day["rain_intensity"] = "light"
            else:
                day["rain_intensity"] = "none"

            # Low rain prob vs expected mm correction
            if day["rain_probability_pct"] < 15 and exp_mm > 2.0:
                day["expected_rainfall_mm"] = round(exp_mm * (day["rain_probability_pct"] / 100.0), 1)

            # Confidence is capped at 'medium'
            day["confidence"] = "medium" if day.get("confidence") == "medium" else "low"
            sanitized_days.append(day)

        data["days"] = sanitized_days
        data["as_of"] = as_of
        data["generated_at"] = datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
        return data
