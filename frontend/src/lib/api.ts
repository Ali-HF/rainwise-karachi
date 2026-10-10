import {
  DatasetMeta,
  WeatherRow,
  MonthlyStat,
  ForecastResponse,
  BriefingResponse,
  AlertItem,
  BacktestResponse,
  ChatMessage
} from "./types";

export async function fetchMeta(): Promise<DatasetMeta> {
  const res = await fetch("/api/meta");
  if (!res.ok) throw new Error("Failed to load dataset metadata");
  return res.json();
}

export async function fetchHistory(as_of?: string, days = 90): Promise<WeatherRow[]> {
  const params = new URLSearchParams();
  if (as_of) params.set("as_of", as_of);
  params.set("days", days.toString());
  const res = await fetch(`/api/history?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load weather history");
  return res.json();
}

export async function fetchMonthlyStats(as_of?: string): Promise<MonthlyStat[]> {
  const params = new URLSearchParams();
  if (as_of) params.set("as_of", as_of);
  const res = await fetch(`/api/stats/monthly?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load monthly statistics");
  return res.json();
}

export async function fetchForecast(as_of?: string, refresh = false): Promise<ForecastResponse> {
  if (refresh) {
    const params = new URLSearchParams();
    if (as_of) params.set("as_of", as_of);
    const res = await fetch(`/api/forecast/refresh?${params.toString()}`, { method: "POST" });
    if (!res.ok) throw new Error("Failed to refresh forecast");
    return res.json();
  }
  const params = new URLSearchParams();
  if (as_of) params.set("as_of", as_of);
  const res = await fetch(`/api/forecast?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load forecast");
  return res.json();
}

export async function fetchBriefing(as_of?: string, commute = "car", style = "casual"): Promise<BriefingResponse> {
  const params = new URLSearchParams({ commute, style });
  if (as_of) params.set("as_of", as_of);
  const res = await fetch(`/api/briefing?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load lifestyle briefing");
  return res.json();
}

export async function fetchAlerts(as_of?: string): Promise<AlertItem[]> {
  const params = new URLSearchParams();
  if (as_of) params.set("as_of", as_of);
  const res = await fetch(`/api/alerts?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load alerts");
  return res.json();
}

export async function fetchBacktest(as_of?: string): Promise<BacktestResponse> {
  const params = new URLSearchParams();
  if (as_of) params.set("as_of", as_of);
  const res = await fetch(`/api/backtest?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load backtest results");
  return res.json();
}

export async function sendChatMessage(messages: { role: string; content: string }[], as_of?: string): Promise<{
  answer: string;
  data_used: { tool: string; args: Record<string, any> }[];
  suggested_followups: string[];
}> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, as_of }),
  });
  if (!res.ok) throw new Error("Failed to get chat response");
  return res.json();
}
