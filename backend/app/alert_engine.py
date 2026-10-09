from typing import Dict, Any, List
from datetime import datetime
from app.config import ALERT_THRESHOLDS

class AlertEngine:
    """
    Deterministic alert rules engine (PRD §7.5).
    Rules decide WHETHER an alert fires and attaches facts.
    Gemini or default templates provide the phrasing.
    """

    DEFAULT_TEMPLATES = {
        "RAIN_TOMORROW": {
            "title": "Rain Expected Tomorrow",
            "body": "Rain forecast for tomorrow ({prob}% chance, ~{mm} mm). Keep rain gear ready and plan commute with extra buffer."
        },
        "RAIN_THIS_WEEK": {
            "title": "Wet Spells Forecast This Week",
            "body": "High probability of rain on {date} ({prob}%). Expect wet roadways and potential traffic slowdowns."
        },
        "HEAVY_RAIN": {
            "title": "Heavy Rainfall Alert",
            "body": "Significant downpour anticipated on {date} with ~{mm} mm expected. Watch out for waterlogging in low-lying underpasses."
        },
        "HEAT": {
            "title": "High Heat Alert",
            "body": "Daily high reaching {temp}°C on {date}. Prioritize hydration, stay in shaded spaces, and wear breathable cotton."
        },
        "STRONG_WIND": {
            "title": "Gusty Winds Expected",
            "body": "Wind speeds up to {wind} km/h forecast on {date}. Secure loose rooftop items and exercise care while commuting."
        },
        "MUGGY": {
            "title": "High Muggy / Discomfort Index",
            "body": "Combined high heat ({temp}°C) and humidity ({humidity}%) on {date}. Stay well-ventilated and hydrated."
        }
    }

    @classmethod
    def evaluate(cls, forecast_days: List[Dict[str, Any]], as_of: str) -> List[Dict[str, Any]]:
        alerts = []
        if not forecast_days:
            return alerts

        # Day 1 is "tomorrow"
        tomorrow = forecast_days[0]
        rain_tomorrow_fired = False

        # Rule 1: RAIN_TOMORROW
        # day+1 rain_probability_pct >= 60 or expected_rainfall_mm >= 2
        t_prob = tomorrow.get("rain_probability_pct", 0)
        t_rain = tomorrow.get("expected_rainfall_mm", 0.0)
        if t_prob >= ALERT_THRESHOLDS["RAIN_TOMORROW_PROB_PCT"] or t_rain >= ALERT_THRESHOLDS["RAIN_TOMORROW_RAIN_MM"]:
            rain_tomorrow_fired = True
            alert_id = f"RAIN_TOMORROW:{tomorrow['date']}:{as_of}"
            facts = {"date": tomorrow["date"], "prob": t_prob, "mm": t_rain}
            tpl = cls.DEFAULT_TEMPLATES["RAIN_TOMORROW"]
            alerts.append({
                "id": alert_id,
                "code": "RAIN_TOMORROW",
                "severity": "medium",
                "date": tomorrow["date"],
                "facts": facts,
                "title": tpl["title"],
                "body": tpl["body"].format(**facts)
            })

        # Evaluate rest of the days
        for i, day in enumerate(forecast_days):
            d_date = day["date"]
            d_prob = day.get("rain_probability_pct", 0)
            d_rain = day.get("expected_rainfall_mm", 0.0)
            d_temp = day.get("temp_max_c", 0.0)
            d_hum = day.get("humidity_pct", 0)
            d_wind = day.get("wind_speed_kmh", 0.0)

            # Rule 2: RAIN_THIS_WEEK (any day with prob >= 70, not already covered by RAIN_TOMORROW on day 0)
            if i > 0 and d_prob >= ALERT_THRESHOLDS["RAIN_THIS_WEEK_PROB_PCT"]:
                alert_id = f"RAIN_THIS_WEEK:{d_date}:{as_of}"
                facts = {"date": d_date, "prob": d_prob, "mm": d_rain}
                tpl = cls.DEFAULT_TEMPLATES["RAIN_THIS_WEEK"]
                alerts.append({
                    "id": alert_id,
                    "code": "RAIN_THIS_WEEK",
                    "severity": "low",
                    "date": d_date,
                    "facts": facts,
                    "title": tpl["title"],
                    "body": tpl["body"].format(**facts)
                })

            # Rule 3: HEAVY_RAIN (expected_rainfall_mm >= 25)
            if d_rain >= ALERT_THRESHOLDS["HEAVY_RAIN_MM"]:
                alert_id = f"HEAVY_RAIN:{d_date}:{as_of}"
                facts = {"date": d_date, "mm": d_rain, "prob": d_prob}
                tpl = cls.DEFAULT_TEMPLATES["HEAVY_RAIN"]
                alerts.append({
                    "id": alert_id,
                    "code": "HEAVY_RAIN",
                    "severity": "high",
                    "date": d_date,
                    "facts": facts,
                    "title": tpl["title"],
                    "body": tpl["body"].format(**facts)
                })

            # Rule 4: HEAT (temp_max_c >= 38; >= 40 -> high)
            if d_temp >= ALERT_THRESHOLDS["HEAT_TEMP_C"]:
                severity = "high" if d_temp >= ALERT_THRESHOLDS["HEAT_EXTREME_TEMP_C"] else "medium"
                alert_id = f"HEAT:{d_date}:{as_of}"
                facts = {"date": d_date, "temp": d_temp}
                tpl = cls.DEFAULT_TEMPLATES["HEAT"]
                alerts.append({
                    "id": alert_id,
                    "code": "HEAT",
                    "severity": severity,
                    "date": d_date,
                    "facts": facts,
                    "title": tpl["title"],
                    "body": tpl["body"].format(**facts)
                })

            # Rule 5: STRONG_WIND (wind_speed_kmh >= 40)
            if d_wind >= ALERT_THRESHOLDS["STRONG_WIND_KMH"]:
                alert_id = f"STRONG_WIND:{d_date}:{as_of}"
                facts = {"date": d_date, "wind": d_wind}
                tpl = cls.DEFAULT_TEMPLATES["STRONG_WIND"]
                alerts.append({
                    "id": alert_id,
                    "code": "STRONG_WIND",
                    "severity": "medium",
                    "date": d_date,
                    "facts": facts,
                    "title": tpl["title"],
                    "body": tpl["body"].format(**facts)
                })

            # Rule 6: MUGGY (temp_max_c >= 35 and humidity_pct >= 75)
            if d_temp >= ALERT_THRESHOLDS["MUGGY_TEMP_C"] and d_hum >= ALERT_THRESHOLDS["MUGGY_HUMIDITY_PCT"]:
                alert_id = f"MUGGY:{d_date}:{as_of}"
                facts = {"date": d_date, "temp": d_temp, "humidity": d_hum}
                tpl = cls.DEFAULT_TEMPLATES["MUGGY"]
                alerts.append({
                    "id": alert_id,
                    "code": "MUGGY",
                    "severity": "low",
                    "date": d_date,
                    "facts": facts,
                    "title": tpl["title"],
                    "body": tpl["body"].format(**facts)
                })

        return alerts
