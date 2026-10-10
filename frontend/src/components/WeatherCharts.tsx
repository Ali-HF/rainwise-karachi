import React, { useState } from "react";
import { WeatherRow, MonthlyStat, ForecastDay, BacktestResponse } from "@/lib/types";
import { BarChart3, TrendingUp, Calendar, Activity, CheckCircle2 } from "lucide-react";

interface WeatherChartsProps {
  history: WeatherRow[];
  forecastDays: ForecastDay[];
  monthlyStats: MonthlyStat[];
  backtest: BacktestResponse | null;
}

export const WeatherCharts: React.FC<WeatherChartsProps> = ({
  history,
  forecastDays,
  monthlyStats,
  backtest,
}) => {
  const [activeTab, setActiveTab] = useState<"rainfall" | "temperature" | "monthly" | "backtest">("rainfall");

  // Prepare last 30 days history + 7 forecast days for rainfall
  const recentHistory = history.slice(-30);
  const maxRain = Math.max(
    ...recentHistory.map((h) => h.rainfall_mm),
    ...forecastDays.map((f) => f.expected_rainfall_mm),
    10
  );

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-slate-800/90 p-5 md:p-6 mb-6 shadow-xl backdrop-blur-xl">
      {/* Header and Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-sky-400" />
            Historical Trends & Accuracy Analytics
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare Karachi observations against forecast outlooks and actual dataset records.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-800/80 border border-slate-700/80 rounded-2xl">
          <button
            onClick={() => setActiveTab("rainfall")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              activeTab === "rainfall" ? "bg-sky-500 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Rainfall (30d + 7d)
          </button>
          <button
            onClick={() => setActiveTab("temperature")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              activeTab === "temperature" ? "bg-sky-500 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Temperature Range
          </button>
          <button
            onClick={() => setActiveTab("monthly")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
              activeTab === "monthly" ? "bg-sky-500 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Monthly Totals
          </button>
          <button
            onClick={() => setActiveTab("backtest")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center gap-1 ${
              activeTab === "backtest" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Backtest View
            {backtest?.available && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>
      </div>

      {/* Tab 1: Rainfall Visualization */}
      {activeTab === "rainfall" && (
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Daily Rainfall (mm)</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" /> Historical
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" /> Forecast (7d)
              </span>
            </div>
          </div>

          <div className="h-56 w-full flex items-end gap-1.5 pt-6 pb-2 border-b border-slate-800 overflow-x-auto">
            {recentHistory.map((item) => {
              const heightPct = Math.max((item.rainfall_mm / maxRain) * 100, item.rainfall_mm > 0 ? 8 : 2);
              return (
                <div
                  key={item.date}
                  className="flex-1 min-w-[12px] flex flex-col items-center group relative h-full justify-end"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-sm transition-all ${
                      item.rainfall_mm > 0 ? "bg-sky-500 group-hover:bg-sky-400" : "bg-slate-800"
                    }`}
                  />
                  {/* Tooltip */}
                  <div className="absolute -top-8 bg-slate-800 border border-slate-700 text-[10px] text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-20 whitespace-nowrap">
                    {item.date}: {item.rainfall_mm}mm
                  </div>
                </div>
              );
            })}

            {/* Separator */}
            <div className="h-full w-0.5 bg-slate-700/80 mx-1" />

            {forecastDays.map((item) => {
              const heightPct = Math.max((item.expected_rainfall_mm / maxRain) * 100, item.expected_rainfall_mm > 0 ? 8 : 2);
              return (
                <div
                  key={item.date}
                  className="flex-1 min-w-[12px] flex flex-col items-center group relative h-full justify-end"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-sm transition-all ${
                      item.expected_rainfall_mm > 0
                        ? "bg-indigo-500 group-hover:bg-indigo-400"
                        : "bg-indigo-950/60"
                    }`}
                  />
                  <div className="absolute -top-8 bg-indigo-900 border border-indigo-700 text-[10px] text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-20 whitespace-nowrap">
                    {item.date} (FC): {item.expected_rainfall_mm}mm
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2">
            <span>{recentHistory[0]?.date}</span>
            <span>as-of</span>
            <span>{forecastDays[forecastDays.length - 1]?.date}</span>
          </div>
        </div>
      )}

      {/* Tab 2: Temperature Range Visualization */}
      {activeTab === "temperature" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Recent & Forecast High/Low Temperatures (°C)</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Max Temp</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Min Temp</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {forecastDays.map((d) => (
              <div key={d.date} className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-center">
                <span className="text-[11px] text-slate-400 font-semibold block mb-1">
                  {new Date(d.date).toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <div className="text-sm font-bold text-amber-400">{d.temp_max_c}°C</div>
                <div className="text-xs text-cyan-300">{d.temp_min_c}°C</div>
                <div className="text-[10px] text-slate-500 mt-1">{d.date.slice(5)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Monthly Totals */}
      {activeTab === "monthly" && (
        <div>
          <div className="text-xs text-slate-400 mb-3">
            Karachi Annual Monthly Rainfall Totals (mm) & Rain Day Counts
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {monthlyStats.map((m) => (
              <div key={m.month} className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/70">
                <span className="text-xs font-bold text-slate-300 block mb-1">{m.month}</span>
                <div className="text-lg font-extrabold text-sky-400">{m.rainfall_total_mm} mm</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {m.rain_days} rain days (≥1mm)
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Avg: {m.avg_temp_max_c}° / {m.avg_temp_min_c}°
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Backtesting Overlay (PRD §8 & §9.2) */}
      {activeTab === "backtest" && (
        <div>
          {backtest && backtest.available ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/50 mb-5">
                <div>
                  <h4 className="text-sm font-bold text-indigo-200">
                    Forecast Accuracy Evaluation vs Historical Dataset Actuals
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Evaluated over {backtest.days_compared} days immediately following {backtest.as_of}.
                  </p>
                </div>

                {backtest.metrics && (
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700">
                      <span className="text-slate-400 block text-[10px]">MAE Temp High</span>
                      <strong className="text-white font-bold">{backtest.metrics.mae_temp_max_c}°C</strong>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700">
                      <span className="text-slate-400 block text-[10px]">MAE Rain</span>
                      <strong className="text-white font-bold">{backtest.metrics.mae_rainfall_mm} mm</strong>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700">
                      <span className="text-slate-400 block text-[10px]">Rain Hit Rate</span>
                      <strong className="text-emerald-400 font-bold">{backtest.metrics.rain_hit_rate_pct}%</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Day-by-day comparison table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 px-3 font-semibold">Date</th>
                      <th className="py-2 px-3 font-semibold">Forecast Rain</th>
                      <th className="py-2 px-3 font-semibold">Actual Rain</th>
                      <th className="py-2 px-3 font-semibold">Forecast High</th>
                      <th className="py-2 px-3 font-semibold">Actual High</th>
                      <th className="py-2 px-3 font-semibold">Rain Match</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {backtest.days.map((row) => (
                      <tr key={row.date} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-white font-medium">{row.date}</td>
                        <td className="py-2 px-3 text-indigo-300">{row.forecast_rain_mm} mm ({row.forecast_rain_prob}%)</td>
                        <td className="py-2 px-3 text-sky-400 font-bold">{row.actual_rain_mm} mm</td>
                        <td className="py-2 px-3 text-slate-300">{row.forecast_temp_max}°C</td>
                        <td className="py-2 px-3 text-slate-300">{row.actual_temp_max}°C</td>
                        <td className="py-2 px-3">
                          {row.rain_hit ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold">
                              Hit
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-semibold">
                              Miss
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-slate-800/40 border border-slate-700/60 text-center text-xs md:text-sm text-slate-300">
              <p className="font-semibold text-slate-200 mb-1">Backtest view is unavailable for the current date.</p>
              <p className="text-slate-400 max-w-md mx-auto">
                {backtest?.message ||
                  "The current date is at or near the end of the dataset. Choose a historical date in the top bar (e.g. 2026-08-11 or 2026-09-15) to backtest the forecast against recorded weather outcomes."}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
