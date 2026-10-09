from typing import Dict, Any, List
import pandas as pd
from app.forecast_service import ForecastService

class BacktestService:
    def __init__(self, data_store, forecast_service: ForecastService):
        self.data_store = data_store
        self.forecast_service = forecast_service

    def run_backtest(self, as_of: str) -> Dict[str, Any]:
        """
        Compares 7-day forecast from as_of with true historical actuals
        for as_of+1 to as_of+7 (if they exist in the dataset).
        """
        as_of_dt = pd.to_datetime(as_of)
        t_start = (as_of_dt + pd.Timedelta(days=1)).strftime("%Y-%m-%d")
        t_end = (as_of_dt + pd.Timedelta(days=7)).strftime("%Y-%m-%d")

        # Fetch actuals from entire dataset
        actuals = self.data_store.get_actuals_for_window(t_start, t_end)
        if len(actuals) < 7:
            return {
                "as_of": as_of,
                "available": False,
                "days_compared": len(actuals),
                "metrics": None,
                "days": [],
                "message": f"Historical actuals for {t_start} to {t_end} are not fully present in the dataset (only {len(actuals)}/7 days available). Backtest is available when choosing an earlier demo date like 2026-08-11 or 2026-09-15."
            }

        forecast = self.forecast_service.get_forecast(as_of)
        f_days = forecast.get("days", [])

        actuals_by_date = {row["date"]: row for row in actuals}
        comparison_days = []
        temp_max_errors = []
        temp_min_errors = []
        rain_errors = []
        rain_hits = 0

        for f_day in f_days:
            d = f_day["date"]
            if d in actuals_by_date:
                act = actuals_by_date[d]
                f_rain = f_day["expected_rainfall_mm"]
                a_rain = act["rainfall_mm"]
                f_tmax = f_day["temp_max_c"]
                a_tmax = act["temp_max_c"]
                f_tmin = f_day["temp_min_c"]
                a_tmin = act["temp_min_c"]

                f_is_rain = f_day["rain_probability_pct"] >= 50 or f_rain >= 1.0
                a_is_rain = a_rain >= 1.0
                hit = (f_is_rain == a_is_rain)
                if hit:
                    rain_hits += 1

                temp_max_errors.append(abs(f_tmax - a_tmax))
                temp_min_errors.append(abs(f_tmin - a_tmin))
                rain_errors.append(abs(f_rain - a_rain))

                comparison_days.append({
                    "date": d,
                    "forecast_rain_mm": round(f_rain, 1),
                    "actual_rain_mm": round(a_rain, 1),
                    "forecast_rain_prob": f_day["rain_probability_pct"],
                    "forecast_temp_max": round(f_tmax, 1),
                    "actual_temp_max": round(a_tmax, 1),
                    "forecast_temp_min": round(f_tmin, 1),
                    "actual_temp_min": round(a_tmin, 1),
                    "rain_hit": hit,
                })

        count = len(comparison_days)
        mae_temp_max = round(sum(temp_max_errors) / count, 2) if count else 0.0
        mae_temp_min = round(sum(temp_min_errors) / count, 2) if count else 0.0
        mae_rain = round(sum(rain_errors) / count, 2) if count else 0.0
        rain_hit_rate = round((rain_hits / count) * 100, 1) if count else 0.0

        return {
            "as_of": as_of,
            "available": True,
            "days_compared": count,
            "metrics": {
                "mae_temp_max_c": mae_temp_max,
                "mae_temp_min_c": mae_temp_min,
                "mae_rainfall_mm": mae_rain,
                "rain_hit_rate_pct": rain_hit_rate,
            },
            "days": comparison_days,
            "message": None
        }
