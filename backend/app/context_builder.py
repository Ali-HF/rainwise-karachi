import pandas as pd
from typing import Dict, Any, List
from datetime import datetime, timedelta

class ContextBuilder:
    @staticmethod
    def for_forecast(data_store, as_of: str) -> Dict[str, Any]:
        """
        Builds the grounding context bundle for Gemini forecasting (PRD §7.2).
        Strictly enforces date <= as_of.
        """
        sliced_df = data_store.get_slice(as_of)
        if sliced_df.empty:
            raise ValueError(f"No weather data available up to as_of date: {as_of}")

        # 1. Dataset Facts
        row_count = len(sliced_df)
        first_date = str(sliced_df["date"].iloc[0])
        last_date = str(sliced_df["date"].iloc[-1])
        facts_text = (
            f"Historical observations: {row_count} daily rows from {first_date} to {last_date}. "
            f"Note: Only approximately 1 year of observations is available; seasonal monsoon and winter patterns appear once."
        )

        # 2. Monthly Stats Table (formatted string)
        monthly_stats = data_store.get_monthly_stats(as_of)
        stats_lines = ["Month | Rain Total (mm) | Rain Days (>=1mm) | Avg Max C | Avg Min C | Avg Humidity % | Avg Wind km/h"]
        for ms in monthly_stats:
            stats_lines.append(
                f"{ms['month']} | {ms['rainfall_total_mm']} | {ms['rain_days']} | "
                f"{ms['avg_temp_max_c']} | {ms['avg_temp_min_c']} | {ms['avg_humidity_pct']} | {ms['avg_wind_speed_kmh']}"
            )
        monthly_stats_table = "\n".join(stats_lines)

        # 3. Target Dates (as_of + 1 to as_of + 7)
        as_of_dt = pd.to_datetime(as_of)
        target_dts = [as_of_dt + pd.Timedelta(days=i) for i in range(1, 8)]
        target_dates = [dt.strftime("%Y-%m-%d") for dt in target_dts]

        # 4. Analog Window (same calendar window 1 year earlier: target_start - 1y to target_end - 1y, +/- 7 days)
        # 1 year earlier is roughly 365 days
        analog_center_start = target_dts[0] - pd.Timedelta(days=365)
        analog_center_end = target_dts[-1] - pd.Timedelta(days=365)
        analog_min = (analog_center_start - pd.Timedelta(days=7)).strftime("%Y-%m-%d")
        analog_max = (analog_center_end + pd.Timedelta(days=7)).strftime("%Y-%m-%d")

        analog_df = sliced_df[(sliced_df["date"] >= analog_min) & (sliced_df["date"] <= analog_max)]
        if not analog_df.empty:
            analog_csv = analog_df.drop(columns=["dt"], errors="ignore").to_csv(index=False)
        else:
            analog_csv = "No analog historical window available within available history."

        # 5. Recent 14 Days
        recent_df = sliced_df.tail(14)
        recent_csv = recent_df.drop(columns=["dt"], errors="ignore").to_csv(index=False)

        # 6. Full History CSV
        full_csv = sliced_df.drop(columns=["dt"], errors="ignore").to_csv(index=False)

        return {
            "as_of": as_of,
            "target_dates": ", ".join(target_dates),
            "target_dates_list": target_dates,
            "facts": facts_text,
            "monthly_stats_table": monthly_stats_table,
            "analog_rows_csv": analog_csv,
            "recent_rows_csv": recent_csv,
            "full_csv": full_csv,
        }
