"use client";

import React, { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { HeroCard } from "@/components/HeroCard";
import { AlertStrip } from "@/components/AlertStrip";
import { ForecastRow } from "@/components/ForecastRow";
import { AdvicePanel } from "@/components/AdvicePanel";
import { WeatherCharts } from "@/components/WeatherCharts";
import { ChatPanel } from "@/components/ChatPanel";
import { SettingsModal } from "@/components/SettingsModal";
import { AlertModal } from "@/components/AlertModal";
import { MessageSquare, Sparkles, AlertCircle } from "lucide-react";

import {
  DatasetMeta,
  WeatherRow,
  MonthlyStat,
  ForecastResponse,
  BriefingResponse,
  AlertItem,
  BacktestResponse,
} from "@/lib/types";
import {
  fetchMeta,
  fetchHistory,
  fetchMonthlyStats,
  fetchForecast,
  fetchBriefing,
  fetchBacktest,
} from "@/lib/api";
import {
  loadSettings,
  saveSettings,
  UserSettings,
  getSeenAlertIds,
  markAlertsAsSeen,
  triggerBrowserNotification,
} from "@/lib/storage";

export default function Home() {
  const [meta, setMeta] = useState<DatasetMeta | null>(null);
  const [asOf, setAsOf] = useState<string>("2026-10-09");
  const [history, setHistory] = useState<WeatherRow[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyStat[]>([]);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [briefing, setBriefing] = useState<BriefingResponse | null>(null);
  const [backtest, setBacktest] = useState<BacktestResponse | null>(null);

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);
  const [settings, setSettings] = useState<UserSettings>(loadSettings());

  // UI state
  const [refreshing, setRefreshing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState<AlertItem[]>([]);

  // 1. Initial Meta Fetch
  useEffect(() => {
    fetchMeta()
      .then((data) => {
        setMeta(data);
        if (data.default_as_of) {
          setAsOf(data.default_as_of);
        }
      })
      .catch((err) => console.error("Could not fetch metadata", err));
  }, []);

  // 2. Fetch Data when asOf changes
  useEffect(() => {
    if (!asOf) return;

    // Fetch history, monthly, forecast, briefing, backtest
    Promise.all([
      fetchHistory(asOf, 90),
      fetchMonthlyStats(asOf),
      fetchForecast(asOf, false),
      fetchBriefing(asOf, settings.commute, settings.style),
      fetchBacktest(asOf),
    ])
      .then(([histData, monthData, fcData, brData, btData]) => {
        setHistory(histData);
        setMonthlyStats(monthData);
        setForecast(fcData);
        setBriefing(brData);
        setBacktest(btData);
        setSelectedDayIdx(0);

        // Update unread alerts
        const seen = getSeenAlertIds();
        const unread = brData.alerts.filter((a) => !seen.includes(a.id));
        setUnreadAlerts(unread);
      })
      .catch((err) => console.error("Error loading dashboard data", err));
  }, [asOf, settings.commute, settings.style]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const refreshedFc = await fetchForecast(asOf, true);
      setForecast(refreshedFc);
      const refreshedBr = await fetchBriefing(asOf, settings.commute, settings.style);
      setBriefing(refreshedBr);
    } catch (e) {
      console.error("Refresh error", e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleMarkAllAlertsRead = () => {
    if (briefing?.alerts) {
      markAlertsAsSeen(briefing.alerts.map((a) => a.id));
      setUnreadAlerts([]);
    }
  };

  const handleToggleTheme = () => {
    const nextTheme: "light" | "dark" = settings.theme === "dark" ? "light" : "dark";
    const updated: UserSettings = { ...settings, theme: nextTheme };
    setSettings(updated);
    saveSettings(updated);
  };

  return (
    <div className={`min-h-screen ${settings.theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-slate-900 text-slate-100"}`}>
      {/* Top Bar */}
      <TopBar
        asOf={asOf}
        onSelectDate={setAsOf}
        demoDates={meta?.demo_suggested_dates || []}
        unreadAlertCount={unreadAlerts.length}
        onOpenAlerts={() => setAlertsOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Honesty / Synthetic Data Disclaimer Banner */}
        <DisclaimerBanner
          dismissed={bannerDismissed}
          onDismiss={() => setBannerDismissed(true)}
        />

        {/* Severe Alert Strip */}
        {briefing?.alerts && (
          <AlertStrip
            alerts={briefing.alerts}
            onSelectAlert={() => setAlertsOpen(true)}
          />
        )}

        {/* Hero Card: Tomorrow in Karachi */}
        <HeroCard
          forecast={forecast}
          morningSummary={briefing?.morning_summary}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />

        {/* 7-Day Outlook Row */}
        {forecast?.days && (
          <ForecastRow
            days={forecast.days}
            selectedIndex={selectedDayIdx}
            onSelectIndex={setSelectedDayIdx}
          />
        )}

        {/* Advice & Reasoning Panel */}
        {forecast?.days && forecast.days[selectedDayIdx] && (
          <AdvicePanel
            day={forecast.days[selectedDayIdx]}
            advice={briefing?.advice?.[selectedDayIdx]}
            packList={briefing?.pack_list || []}
          />
        )}

        {/* Charts Section: Rainfall, Temps, Monthly, Backtest */}
        <WeatherCharts
          history={history}
          forecastDays={forecast?.days || []}
          monthlyStats={monthlyStats}
          backtest={backtest}
        />
      </main>

      {/* Floating Chat Trigger */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 px-4 py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-xs md:text-sm shadow-xl shadow-sky-500/25 flex items-center gap-2 hover:scale-105 transition-all"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Ask RainWise AI</span>
        </button>
      )}

      {/* Grounded Chat Panel */}
      <ChatPanel
        asOf={asOf}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={(newS) => {
          setSettings(newS);
          saveSettings(newS);
        }}
        onTestNotification={() =>
          triggerBrowserNotification(
            "RainWise Karachi Alert",
            "Test notification: Rain expected tomorrow (65% probability, ~5 mm)."
          )
        }
      />

      {/* Alert List Modal */}
      <AlertModal
        isOpen={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        alerts={briefing?.alerts || []}
        onMarkAllRead={handleMarkAllAlertsRead}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 px-4 text-center text-xs text-slate-500">
        <p>
          RainWise Karachi • Dataset range: {meta?.first_date || "2025-10-10"} to {meta?.last_date || "2026-10-09"} ({meta?.row_count || 365} rows)
        </p>
        <p className="mt-1">
          Model: <span className="text-slate-400 font-mono">Gemini 2.5 Flash</span> • Grounded with Python analytics & Climatology fallback.
        </p>
      </footer>
    </div>
  );
}
