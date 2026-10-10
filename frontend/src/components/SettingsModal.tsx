import React from "react";
import { UserSettings } from "@/lib/storage";
import { X, Sliders, Bell, Car, Check } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSave: (newSettings: UserSettings) => void;
  onTestNotification: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
  onTestNotification,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-400" />
            Preferences & Settings
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Commute Selection */}
        <div>
          <label className="text-xs font-bold text-slate-300 block mb-2">Daily Commute Mode</label>
          <div className="grid grid-cols-4 gap-2">
            {(["car", "bike", "bus", "walk"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => onSave({ ...settings, commute: mode })}
                className={`py-2 text-xs font-semibold rounded-xl capitalize transition-all border ${
                  settings.commute === mode
                    ? "bg-sky-500 border-sky-400 text-white shadow-md shadow-sky-500/20"
                    : "bg-slate-800/80 border-slate-700/80 text-slate-300 hover:text-white"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Wardrobe Selection */}
        <div>
          <label className="text-xs font-bold text-slate-300 block mb-2">Wardrobe Style</label>
          <div className="grid grid-cols-3 gap-2">
            {(["casual", "formal", "traditional"] as const).map((st) => (
              <button
                key={st}
                onClick={() => onSave({ ...settings, style: st })}
                className={`py-2 text-xs font-semibold rounded-xl capitalize transition-all border ${
                  settings.style === st
                    ? "bg-sky-500 border-sky-400 text-white shadow-md shadow-sky-500/20"
                    : "bg-slate-800/80 border-slate-700/80 text-slate-300 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Browser Notifications & Test */}
        <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/70 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyan-400" />
              Browser Notifications
            </span>
            <button
              onClick={() => onSave({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}
              className={`w-11 h-6 rounded-full transition-colors relative ${
                settings.notificationsEnabled ? "bg-sky-500" : "bg-slate-700"
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.notificationsEnabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <button
            onClick={onTestNotification}
            className="w-full py-2 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
          >
            Send Test Notification
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 font-bold text-xs text-white transition-colors"
        >
          Save & Close
        </button>
      </div>
    </div>
  );
};
