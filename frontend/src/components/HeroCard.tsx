import React from "react";
import { RefreshCw, Droplets, Wind, Gauge, Sparkles, CheckCircle2, ShieldAlert } from "lucide-react";
import { ForecastResponse } from "@/lib/types";
import { WeatherIcon } from "./WeatherIcon";

interface HeroCardProps {
  forecast: ForecastResponse | null;
  morningSummary?: string;
  onRefresh: () => void;
  refreshing: boolean;
}

export const HeroCard: React.FC<HeroCardProps> = ({
  forecast,
  morningSummary,
  onRefresh,
  refreshing,
}) => {
  if (!forecast || !forecast.days || forecast.days.length === 0) {
    return (
      <div className="w-full h-48 rounded-2xl bg-slate-800/40 border border-slate-700/50 animate-pulse flex items-center justify-center text-slate-400">
        Loading forecast model...
      </div>
    );
  }

  const tomorrow = forecast.days[0];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/90 via-slate-800/80 to-slate-900/90 border border-slate-700/70 p-6 md:p-8 shadow-2xl backdrop-blur-xl mb-6">
      {/* Decorative ambient glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left Column: Tomorrow's headline & metrics */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
              Tomorrow ({tomorrow.date})
            </span>
            <span
              className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center gap-1 ${
                forecast.source === "gemini"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              Source: {forecast.source === "gemini" ? "Gemini 2.5 Flash" : "Climatology Baseline"}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <div className="p-3.5 bg-slate-800/90 rounded-2xl border border-slate-700 shadow-md">
              <WeatherIcon condition={tomorrow.condition} size={48} />
            </div>
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                  {tomorrow.temp_max_c}°
                </span>
                <span className="text-xl md:text-2xl text-slate-400 font-medium">
                  / {tomorrow.temp_min_c}°C
                </span>
              </div>
              <p className="text-sm font-medium capitalize text-sky-300 mt-0.5">
                {tomorrow.condition.replace("_", " ")} • {tomorrow.rain_intensity} rain
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-slate-300">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span>Rain Probability:</span>
              <strong className="text-white font-bold">{tomorrow.rain_probability_pct}%</strong>
              <span className="text-slate-400">({tomorrow.expected_rainfall_mm} mm)</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
              <Gauge className="w-4 h-4 text-teal-400" />
              <span>Humidity:</span>
              <strong className="text-white font-bold">{tomorrow.humidity_pct}%</strong>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
              <Wind className="w-4 h-4 text-indigo-400" />
              <span>Wind:</span>
              <strong className="text-white font-bold">{tomorrow.wind_speed_kmh} km/h</strong>
            </div>
          </div>
        </div>

        {/* Right Column: AI Morning Briefing & Refresh */}
        <div className="lg:max-w-md w-full bg-slate-800/70 border border-slate-700/80 rounded-2xl p-4 md:p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                AI Daily Briefing
              </h4>
              <button
                onClick={onRefresh}
                disabled={refreshing}
                className="p-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-300 hover:text-white transition-all disabled:opacity-50"
                title="Force refresh forecast"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-sky-400" : ""}`} />
              </button>
            </div>
            <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
              {morningSummary || forecast.week_summary}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
            <span>Confidence: <strong className="text-slate-300 capitalize">{tomorrow.confidence}</strong></span>
            <span>Generated: {new Date(forecast.generated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
