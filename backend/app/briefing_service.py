import json
import logging
from datetime import datetime
from typing import Dict, Any, List
from app.schemas import BriefingResponse, DayAdvice, OutfitAdvice
from app.gemini_client import GeminiClient
from app.alert_engine import AlertEngine
from app.config import PROMPT_VERSION, PROMPTS_DIR

logger = logging.getLogger(__name__)

class BriefingService:
    def __init__(self, gemini_client: GeminiClient):
        self.gemini_client = gemini_client
        self.prompt_template = self._load_prompt_template()

    def _load_prompt_template(self) -> str:
        prompt_file = PROMPTS_DIR / "briefing.md"
        if prompt_file.exists():
            return prompt_file.read_text(encoding="utf-8")
        return ""

    def generate_briefing(
        self,
        forecast_data: Dict[str, Any],
        as_of: str,
        commute: str = "car",
        style: str = "casual"
    ) -> Dict[str, Any]:
        alerts = AlertEngine.evaluate(forecast_data.get("days", []), as_of)

        if self.gemini_client.is_configured:
            try:
                alert_facts_json = json.dumps([
                    {"alert_id": a["id"], "code": a["code"], "facts": a["facts"]}
                    for a in alerts
                ])
                prompt = self.prompt_template.format(
                    commute=commute,
                    style=style,
                    forecast_json=json.dumps(forecast_data),
                    alert_facts_json=alert_facts_json
                )
                parsed = self.gemini_client.generate_structured(
                    prompt=prompt,
                    response_schema=BriefingResponse,
                    temperature=0.3
                )
                if parsed:
                    res = parsed.model_dump()
                    res["as_of"] = as_of
                    res["commute"] = commute
                    res["style"] = style
                    res["alerts"] = alerts
                    return res
            except Exception as e:
                logger.warning(f"Gemini briefing generation failed: {e}. Falling back to rule-based advice.")

        return self._generate_fallback_briefing(forecast_data, alerts, as_of, commute, style)

    def _generate_fallback_briefing(
        self,
        forecast_data: Dict[str, Any],
        alerts: List[Dict[str, Any]],
        as_of: str,
        commute: str,
        style: str
    ) -> Dict[str, Any]:
        days = forecast_data.get("days", [])
        advice_list = []

        has_rain_week = any(d.get("rain_probability_pct", 0) >= 50 for d in days)
        pack_list = ["Water bottle", "Sunglasses"]
        if has_rain_week:
            pack_list.append("Compact umbrella")
            pack_list.append("Waterproof bag cover")

        for d in days:
            date_str = d["date"]
            prob = d.get("rain_probability_pct", 0)
            exp_mm = d.get("expected_rainfall_mm", 0.0)
            t_max = d.get("temp_max_c", 32.0)
            hum = d.get("humidity_pct", 65)

            # Rain gear
            if exp_mm >= 15.0 or prob >= 75:
                rain_gear = "raincoat_and_waterproof_shoes"
            elif exp_mm >= 2.0 or prob >= 40:
                rain_gear = "carry_umbrella"
            else:
                rain_gear = "none"

            # Outfit & fabric
            if style == "traditional":
                top = "Breathable lawn kurta" if t_max > 33 else "Cotton kurta"
                bottom = "Cotton shalwar"
                fabric = "Pure cotton / lawn for optimal Karachi sea-breeze airflow"
            elif style == "formal":
                top = "Lightweight dress shirt"
                bottom = "Chinos or tailored slacks"
                fabric = "Wrinkle-resistant lightweight cotton blend"
            else:
                top = "Breathable t-shirt"
                bottom = "Denim or cotton shorts" if t_max > 35 else "Comfortable trousers"
                fabric = "Lightweight moisture-wicking cotton"

            footwear = "Waterproof shoes / closed boots" if rain_gear != "none" else "Breathable sneakers or loafers"
            accessories = ["Sun hat", "UV sunglasses"] if t_max > 36 else ["Sunglasses"]

            # Commute tip
            if commute == "bike":
                commute_tip = "Slick roads expected; reduce speed and pack a sealed rain poncho." if prob > 40 else "Pleasant road conditions for two-wheelers."
            elif commute == "bus":
                commute_tip = "Allow 15 extra minutes; bus routes may face water-logging delays." if prob > 50 else "Regular public transit schedules expected."
            elif commute == "walk":
                commute_tip = "Wear water-resistant footwear and carry an umbrella." if prob > 30 else "Great weather for walking in the early morning."
            else:
                commute_tip = "Be mindful of slow traffic near underpasses during spells." if prob > 50 else "Smooth driving conditions across major arteries."

            # Outdoor rating
            if exp_mm >= 10.0 or t_max >= 40.0:
                outdoor_rating = "avoid"
                outdoor_note = "Severe conditions forecast; reschedule non-essential outdoor tasks."
            elif prob >= 45 or t_max >= 36:
                outdoor_rating = "okay"
                outdoor_note = "Fair conditions, keep an eye out for sudden clouds or midday heat."
            else:
                outdoor_rating = "good"
                outdoor_note = "Excellent conditions for outdoor activities and exercise."

            # Health tip
            if t_max >= 38 or (t_max >= 34 and hum >= 75):
                health_tip = "Electrolyte hydration recommended; avoid direct midday sun exposure."
            elif prob > 50:
                health_tip = "Keep feet dry and beware of damp environments."
            else:
                health_tip = "Stay regularly hydrated and maintain good sun protection."

            advice_list.append({
                "date": date_str,
                "outfit": {
                    "top": top,
                    "bottom": bottom,
                    "footwear": footwear,
                    "accessories": accessories,
                    "fabric_tip": fabric
                },
                "rain_gear": rain_gear,
                "commute_tip": commute_tip,
                "outdoor_rating": outdoor_rating,
                "outdoor_note": outdoor_note,
                "health_tip": health_tip
            })

        first_day = days[0] if days else {}
        first_prob = first_day.get("rain_probability_pct", 0)
        first_tmax = first_day.get("temp_max_c", 33.0)
        morning_summary = (
            f"Outlook for tomorrow: highs around {first_tmax}°C with a {first_prob}% chance of rainfall. "
            f"Active alerts: {len(alerts)}. Plan your commute accordingly and stay hydrated throughout the day."
        )

        return {
            "as_of": as_of,
            "commute": commute,
            "style": style,
            "morning_summary": morning_summary,
            "advice": advice_list,
            "pack_list": pack_list,
            "alerts": alerts,
            "generated_at": datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
        }
