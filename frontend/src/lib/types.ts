export interface WeatherRow {
  date: string;
  temp_max_c: number;
  temp_min_c: number;
  humidity_pct: number;
  pressure_hpa: number;
  wind_speed_kmh: number;
  cloud_cover_pct: number;
  rainfall_mm: number;
}

export interface MonthlyStat {
  month: string;
  rainfall_total_mm: number;
  rain_days: number;
  avg_temp_max_c: number;
  avg_temp_min_c: number;
  avg_humidity_pct: number;
  avg_wind_speed_kmh: number;
}

export interface DemoDateItem {
  label: string;
  date: string;
  badge: string;
}

export interface DatasetMeta {
  city: string;
  coordinates: string;
  first_date: string;
  last_date: string;
  row_count: number;
  data_hash: string;
  default_as_of: string;
  demo_suggested_dates: DemoDateItem[];
  is_stale: boolean;
}

export interface ForecastDay {
  date: string;
  rain_probability_pct: number;
  expected_rainfall_mm: number;
  rain_intensity: "none" | "light" | "moderate" | "heavy";
  temp_max_c: number;
  temp_min_c: number;
  humidity_pct: number;
  wind_speed_kmh: number;
  condition: "clear" | "partly_cloudy" | "cloudy" | "humid" | "light_rain" | "rain" | "heavy_rain" | "windy" | "hot";
  confidence: "low" | "medium";
  reasoning: string;
}

export interface ForecastResponse {
  as_of: string;
  source: "gemini" | "fallback";
  generated_at: string;
  cached: boolean;
  days: ForecastDay[];
  week_summary: string;
  data_limitations: string;
}

export interface OutfitAdvice {
  top: string;
  bottom: string;
  footwear: string;
  accessories: string[];
  fabric_tip: string;
}

export interface DayAdvice {
  date: string;
  outfit: OutfitAdvice;
  rain_gear: "none" | "carry_umbrella" | "raincoat_and_waterproof_shoes";
  commute_tip: string;
  outdoor_rating: "good" | "okay" | "avoid";
  outdoor_note: string;
  health_tip: string;
}

export interface AlertItem {
  id: string;
  code: string;
  severity: "low" | "medium" | "high";
  date: string;
  title: string;
  body: string;
  facts: Record<string, any>;
}

export interface BriefingResponse {
  as_of: string;
  commute: string;
  style: string;
  morning_summary: string;
  advice: DayAdvice[];
  pack_list: string[];
  alerts: AlertItem[];
  generated_at: string;
}

export interface BacktestDayComparison {
  date: string;
  forecast_rain_mm: number;
  actual_rain_mm: number;
  forecast_rain_prob: number;
  forecast_temp_max: number;
  actual_temp_max: number;
  forecast_temp_min: number;
  actual_temp_min: number;
  rain_hit: boolean;
}

export interface BacktestResponse {
  as_of: string;
  available: boolean;
  days_compared: number;
  metrics: {
    mae_temp_max_c: number;
    mae_temp_min_c: number;
    mae_rainfall_mm: number;
    rain_hit_rate_pct: number;
  } | null;
  days: BacktestDayComparison[];
  message?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  data_used?: { tool: string; args: Record<string, any> }[];
  suggested_followups?: string[];
}
