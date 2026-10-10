import React from "react";
import { ForecastDay } from "@/lib/types";
import { WeatherIcon } from "./WeatherIcon";
import { Droplets, Wind, ShieldCheck } from "lucide-react";

interface ForecastRowProps {
  days: ForecastDay[];
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
}

export const ForecastRow: React.FC<ForecastRowProps> = ({ days, selectedIndex, onSelectIndex }) => {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          7-Day Weather Outlook
        </h3>
        <span className="text-xs text-slate-400">Click any day for advice & reasoning</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {days.map((day, idx) => {
          const isSelected = selectedIndex === idx;
          const dateObj = new Date(day.date);
          const weekday = dateObj.toLocaleDateString("en-US", { weekday: "short" });
          const dayNum = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });

          return (
            <button
              key={day.date}
              onClick={() => onSelectIndex(idx)}
              className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between h-44 relative overflow-hidden ${
                isSelected
                  ? "bg-slate-800/90 border-sky-400 ring-2 ring-sky-400/30 shadow-lg shadow-sky-500/10"
                  : "bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700/80"
              }`}
            >
              {isSelected && (
                <div className="absolute top-0 right-0 w-12 h-12 bg-sky-500/20 rounded-bl-full pointer-events-none" />
              )}

              {/* Day header */}
              <div>
                <span className="text-xs font-bold text-white block">{weekday}</span>
                <span className="text-[11px] text-slate-400 block">{dayNum}</span>
              </div>

              {/* Weather Icon & Condition */}
              <div className="my-2 flex flex-col items-center">
                <WeatherIcon condition={day.condition} size={28} />
                <span className="text-[11px] font-medium text-slate-300 mt-1 capitalize truncate w-full text-center">
                  {day.condition.replace("_", " ")}
                </span>
              </div>

              {/* Temperatures & Rain Prob */}
              <div className="pt-2 border-t border-slate-700/60 w-full">
                <div className="flex items-baseline justify-between text-xs mb-1">
                  <span className="font-bold text-white">{day.temp_max_c}°</span>
                  <span className="text-slate-400">{day.temp_min_c}°</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="flex items-center gap-0.5 text-cyan-300 font-medium">
                    <Droplets className="w-3 h-3" />
                    {day.rain_probability_pct}%
                  </span>
                  {day.expected_rainfall_mm > 0 && (
                    <span className="text-slate-400">{day.expected_rainfall_mm}mm</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
