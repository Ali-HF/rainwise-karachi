export interface UserSettings {
  commute: "car" | "bike" | "bus" | "walk";
  style: "casual" | "formal" | "traditional";
  theme: "light" | "dark";
  notificationsEnabled: boolean;
  quietHours: boolean;
}

const SETTINGS_KEY = "rainwise_settings";
const SEEN_ALERTS_KEY = "rainwise_seen_alerts";

export function loadSettings(): UserSettings {
  if (typeof window === "undefined") {
    return {
      commute: "car",
      style: "casual",
      theme: "light",
      notificationsEnabled: false,
      quietHours: false,
    };
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading settings", e);
  }
  return {
    commute: "car",
    style: "casual",
    theme: "light",
    notificationsEnabled: false,
    quietHours: false,
  };
}

export function saveSettings(settings: UserSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error("Error saving settings", e);
  }
}

export function getSeenAlertIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SEEN_ALERTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function markAlertsAsSeen(alertIds: string[]) {
  if (typeof window === "undefined") return;
  try {
    const current = getSeenAlertIds();
    const updated = Array.from(new Set([...current, ...alertIds]));
    localStorage.setItem(SEEN_ALERTS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Error marking alerts", e);
  }
}

export function requestBrowserNotification(): Promise<NotificationPermission> {
  if (typeof window !== "undefined" && "Notification" in window) {
    return Notification.requestPermission();
  }
  return Promise.resolve("denied");
}

export function triggerBrowserNotification(title: string, body: string) {
  if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(title, {
        body,
        icon: "/favicon.ico",
      });
    } catch (e) {
      console.warn("Could not fire notification", e);
    }
  }
}
