import React from "react";
import { AlertItem } from "@/lib/types";
import { AlertTriangle, Flame, Wind, CloudRain, Droplets } from "lucide-react";

interface AlertStripProps {
  alerts: AlertItem[];
  onSelectAlert: (alert: AlertItem) => void;
}

export const AlertStrip: React.FC<AlertStripProps> = ({ alerts, onSelectAlert }) => {
  if (!alerts || alerts.length === 0) return null;

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-rose-500/20 border-rose-500/40 text-rose-200 hover:bg-rose-500/30";
      case "medium":
        return "bg-amber-500/20 border-amber-500/40 text-amber-200 hover:bg-amber-500/30";
      case "low":
      default:
        return "bg-sky-500/20 border-sky-500/40 text-sky-200 hover:bg-sky-500/30";
    }
  };

  const getAlertIcon = (code: string) => {
    switch (code) {
      case "HEAT":
        return <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case "STRONG_WIND":
        return <Wind className="w-3.5 h-3.5 text-teal-300 shrink-0" />;
      case "HEAVY_RAIN":
      case "RAIN_TOMORROW":
      case "RAIN_THIS_WEEK":
        return <CloudRain className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case "MUGGY":
      default:
        return <Droplets className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
    }
  };

  return (
    <div className="mb-6 flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1.5 mr-1">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        Alerts ({alerts.length}):
      </span>
      {alerts.map((alert) => (
        <button
          key={alert.id}
          onClick={() => onSelectAlert(alert)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all shadow-sm shrink-0 ${getSeverityStyle(
            alert.severity
          )}`}
        >
          {getAlertIcon(alert.code)}
          <span>{alert.title}</span>
          <span className="opacity-70 text-[10px]">({alert.date})</span>
        </button>
      ))}
    </div>
  );
};
