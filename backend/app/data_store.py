import hashlib
import os
from pathlib import Path
from typing import Dict, Any, List, Optional
import pandas as pd
from datetime import datetime, timedelta

class DataValidationError(Exception):
    pass

class DataStore:
    REQUIRED_COLUMNS = [
        "date", "temp_max_c", "temp_min_c", "humidity_pct",
        "pressure_hpa", "wind_speed_kmh", "cloud_cover_pct", "rainfall_mm"
    ]

    def __init__(self, csv_path: str):
        self.csv_path = Path(csv_path)
        self.df: pd.DataFrame = pd.DataFrame()
        self.data_hash: str = ""
        self.first_date: str = ""
        self.last_date: str = ""
        self.row_count: int = 0
        self.load_and_validate()

    def load_and_validate(self):
        if not self.csv_path.exists():
            raise DataValidationError(f"Weather dataset file not found at: {self.csv_path}")

        # Compute data hash
        with open(self.csv_path, "rb") as f:
            file_bytes = f.read()
            self.data_hash = hashlib.sha1(file_bytes).hexdigest()

        try:
            df = pd.read_csv(self.csv_path)
        except Exception as e:
            raise DataValidationError(f"Failed to parse CSV: {e}")

        # 1. Column existence
        missing_cols = [c for c in self.REQUIRED_COLUMNS if c not in df.columns]
        if missing_cols:
            raise DataValidationError(f"Dataset missing required columns: {missing_cols}")

        df = df[self.REQUIRED_COLUMNS].copy()

        # 2. Date column validation
        try:
            df["dt"] = pd.to_datetime(df["date"], format="%Y-%m-%d", errors="raise")
        except Exception as e:
            raise DataValidationError(f"Invalid date format in dataset: {e}")

        # Check unique and sorted
        if not df["dt"].is_monotonic_increasing:
            raise DataValidationError("Dataset dates must be sorted ascending.")
        if df["dt"].duplicated().any():
            dups = df[df["dt"].duplicated()]["date"].tolist()
            raise DataValidationError(f"Dataset contains duplicate dates: {dups}")

        # Check continuity (no gaps)
        date_range = pd.date_range(start=df["dt"].iloc[0], end=df["dt"].iloc[-1], freq="D")
        if len(date_range) != len(df):
            missing_dates = set(date_range) - set(df["dt"])
            raise DataValidationError(f"Dataset has missing date continuity gaps: {list(missing_dates)[:5]}")

        # 3. Numeric range validations
        errors = []
        if (df["temp_max_c"] < -5.0).any() or (df["temp_max_c"] > 55.0).any():
            errors.append("temp_max_c out of range [-5, 55]")
        if (df["temp_min_c"] < -5.0).any() or (df["temp_min_c"] > 50.0).any():
            errors.append("temp_min_c out of range [-5, 50]")
        if (df["temp_max_c"] < df["temp_min_c"]).any():
            errors.append("Found rows where temp_max_c < temp_min_c")
        if (df["humidity_pct"] < 0).any() or (df["humidity_pct"] > 100).any():
            errors.append("humidity_pct out of range [0, 100]")
        if (df["pressure_hpa"] < 950.0).any() or (df["pressure_hpa"] > 1060.0).any():
            errors.append("pressure_hpa out of range [950, 1060]")
        if (df["wind_speed_kmh"] < 0.0).any() or (df["wind_speed_kmh"] > 200.0).any():
            errors.append("wind_speed_kmh out of range [0, 200]")
        if (df["cloud_cover_pct"] < 0).any() or (df["cloud_cover_pct"] > 100).any():
            errors.append("cloud_cover_pct out of range [0, 100]")
        if (df["rainfall_mm"] < 0.0).any() or (df["rainfall_mm"] > 500.0).any():
            errors.append("rainfall_mm out of range [0, 500]")

        if errors:
            raise DataValidationError(f"Dataset integrity validation failed: {'; '.join(errors)}")

        self.df = df
        self.row_count = len(df)
        self.first_date = str(df["date"].iloc[0])
        self.last_date = str(df["date"].iloc[-1])

    def resolve_as_of(self, as_of: Optional[str] = None, app_today_config: str = "dataset_end") -> str:
        if as_of and as_of.strip():
            target = as_of.strip()
            # If requested date is earlier than first date + 14 days, clamp to first + 14 days
            min_as_of = (pd.to_datetime(self.first_date) + pd.Timedelta(days=14)).strftime("%Y-%m-%d")
            if target < min_as_of:
                return min_as_of
            return target

        if app_today_config == "dataset_end":
            return self.last_date
        elif app_today_config == "real":
            # UTC+5 today date
            utc_now = datetime.utcnow() + timedelta(hours=5)
            today_str = utc_now.strftime("%Y-%m-%d")
            return min(today_str, self.last_date)
        else:
            return app_today_config

    def get_slice(self, as_of: str) -> pd.DataFrame:
        """Returns dataframe strictly filtered to date <= as_of (NO LEAKAGE RULE)."""
        return self.df[self.df["date"] <= as_of].copy()

    def get_history(self, as_of: str, days: int = 90) -> List[Dict[str, Any]]:
        sliced = self.get_slice(as_of)
        days = min(max(days, 1), 365)
        tail = sliced.tail(days)
        records = tail.drop(columns=["dt"], errors="ignore").to_dict(orient="records")
        return records

    def get_monthly_stats(self, as_of: str) -> List[Dict[str, Any]]:
        sliced = self.get_slice(as_of)
        if sliced.empty:
            return []

        sliced["month"] = sliced["dt"].dt.strftime("%Y-%m")
        grouped = sliced.groupby("month")

        stats = []
        for month, group in grouped:
            rain_days = int((group["rainfall_mm"] >= 1.0).sum())
            stats.append({
                "month": str(month),
                "rainfall_total_mm": round(float(group["rainfall_mm"].sum()), 1),
                "rain_days": rain_days,
                "avg_temp_max_c": round(float(group["temp_max_c"].mean()), 1),
                "avg_temp_min_c": round(float(group["temp_min_c"].mean()), 1),
                "avg_humidity_pct": round(float(group["humidity_pct"].mean()), 1),
                "avg_wind_speed_kmh": round(float(group["wind_speed_kmh"].mean()), 1),
            })
        return stats

    def get_period_stats(self, start_date: str, end_date: str, as_of: str) -> Dict[str, Any]:
        sliced = self.get_slice(as_of)
        mask = (sliced["date"] >= start_date) & (sliced["date"] <= end_date)
        period_df = sliced[mask]

        if period_df.empty:
            return {
                "start_date": start_date,
                "end_date": end_date,
                "row_count": 0,
                "message": "No data found in requested range up to as_of date."
            }

        return {
            "start_date": start_date,
            "end_date": end_date,
            "row_count": len(period_df),
            "rainfall_total_mm": round(float(period_df["rainfall_mm"].sum()), 1),
            "rain_days": int((period_df["rainfall_mm"] >= 1.0).sum()),
            "avg_temp_max_c": round(float(period_df["temp_max_c"].mean()), 1),
            "avg_temp_min_c": round(float(period_df["temp_min_c"].mean()), 1),
            "max_temp_c": round(float(period_df["temp_max_c"].max()), 1),
            "min_temp_c": round(float(period_df["temp_min_c"].min()), 1),
            "avg_humidity_pct": round(float(period_df["humidity_pct"].mean()), 1),
            "avg_wind_speed_kmh": round(float(period_df["wind_speed_kmh"].mean()), 1),
        }

    def get_actuals_for_window(self, start_date: str, end_date: str) -> List[Dict[str, Any]]:
        """Used ONLY for backtesting against true dataset values."""
        mask = (self.df["date"] >= start_date) & (self.df["date"] <= end_date)
        res = self.df[mask].drop(columns=["dt"], errors="ignore").to_dict(orient="records")
        return res
