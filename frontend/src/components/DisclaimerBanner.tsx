import React from "react";
import { AlertCircle, X } from "lucide-react";

interface DisclaimerBannerProps {
  onDismiss: () => void;
  dismissed: boolean;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ onDismiss, dismissed }) => {
  if (dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-sky-900/90 to-indigo-950/90 border border-sky-500/30 text-sky-100 px-4 py-2.5 rounded-xl shadow-lg backdrop-blur-md flex items-center justify-between gap-3 text-xs md:text-sm animate-fade-in mb-6">
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
        <span>
          <strong className="text-amber-300 font-semibold">Demo Project:</strong> Built on a synthetic dataset (365 days).
          Forecasts are AI-generated pattern estimates, not official records. For real meteorological warnings in Karachi, follow the{" "}
          <strong className="text-sky-300">Pakistan Meteorological Department (PMD)</strong>.
        </span>
      </div>
      <button
        onClick={onDismiss}
        className="p-1 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors"
        title="Dismiss banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
