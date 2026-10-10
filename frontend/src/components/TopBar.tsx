import React from "react";
import { CloudLightning, Bell, Settings, Sun, Moon, Calendar, Sparkles } from "lucide-react";
import { DemoDateItem } from "@/lib/types";

interface TopBarProps {
  asOf: string;
  onSelectDate: (d: string) => void;
  demoDates: DemoDateItem[];
  unreadAlertCount: number;
  onOpenAlerts: () => void;
  onOpenSettings: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  asOf,
  onSelectDate,
  demoDates,
  unreadAlertCount,
  onOpenAlerts,
  onOpenSettings,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-slate-900/80 border-b border-slate-800/80 px-4 md:px-8 py-3.5 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Logo & City */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white font-bold">
            <CloudLightning className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                RainWise <span className="text-sky-400 font-extrabold">Karachi</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
                AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-400">Sindh, Pakistan • 24.86° N, 67.00° E</p>
          </div>
        </div>

        {/* Date Selector & Action buttons */}
        <div className="flex items-center gap-2 md:gap-3 flex-wrap">
          {/* Demo Date Picker Selector */}
          <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700/80 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 shadow-inner">
            <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="text-slate-400 text-[11px] hidden sm:inline">As-of:</span>
            <select
              value={asOf}
              onChange={(e) => onSelectDate(e.target.value)}
              className="bg-transparent text-slate-200 outline-none cursor-pointer font-medium text-xs pr-1"
            >
              {demoDates.map((item) => (
                <option key={item.date} value={item.date} className="bg-slate-900 text-slate-200">
                  {item.label} ({item.date})
                </option>
              ))}
            </select>
          </div>

          {/* Notifications Bell */}
          <button
            onClick={onOpenAlerts}
            className="relative p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-slate-300 hover:text-white transition-all"
            title="Weather Alerts"
          >
            <Bell className="w-4 h-4" />
            {unreadAlertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
                {unreadAlertCount}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-slate-300 hover:text-white transition-all"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-300" />}
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-slate-300 hover:text-white transition-all"
            title="Lifestyle & App Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
