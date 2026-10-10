import React from "react";
import { DayAdvice, ForecastDay } from "@/lib/types";
import { Shirt, Umbrella, Bike, HeartPulse, Sparkles, Check, Info } from "lucide-react";

interface AdvicePanelProps {
  day: ForecastDay;
  advice?: DayAdvice;
  packList: string[];
}

export const AdvicePanel: React.FC<AdvicePanelProps> = ({ day, advice, packList }) => {
  return (
    <div className="rounded-3xl bg-slate-900/80 border border-slate-800/90 p-5 md:p-6 mb-6 shadow-xl backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            Detailed Advice & Reasoning — {day.date}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            AI reasoning and lifestyle recommendations customized for Karachi conditions.
          </p>
        </div>

        {/* Confidence chip */}
        <div className="px-3 py-1 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
          <span>Confidence:</span>
          <span className="font-semibold text-sky-400 capitalize">{day.confidence}</span>
        </div>
      </div>

      {/* AI Grounded Reasoning Card */}
      <div className="mb-6 p-3.5 rounded-2xl bg-sky-950/30 border border-sky-800/40 text-xs md:text-sm text-sky-200 flex items-start gap-3">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold text-sky-300">Grounding Evidence: </strong>
          <span>{day.reasoning}</span>
        </div>
      </div>

      {/* Advice Grid */}
      {advice && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* 1. Outfit */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-2">
                <Shirt className="w-4 h-4 text-indigo-400" />
                Outfit Recommendation
              </div>
              <ul className="text-xs text-slate-300 space-y-1">
                <li>• Top: <strong className="text-white">{advice.outfit.top}</strong></li>
                <li>• Bottom: <strong className="text-white">{advice.outfit.bottom}</strong></li>
                <li>• Footwear: <strong className="text-white">{advice.outfit.footwear}</strong></li>
              </ul>
            </div>
            <p className="text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-slate-700/50 italic">
              {advice.outfit.fabric_tip}
            </p>
          </div>

          {/* 2. Rain Gear */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-2">
                <Umbrella className="w-4 h-4 text-cyan-400" />
                Rain Gear Status
              </div>
              <p className="text-xs font-semibold text-white capitalize mb-1">
                {advice.rain_gear.replace(/_/g, " ")}
              </p>
              <p className="text-xs text-slate-300">
                {advice.rain_gear === "none"
                  ? "No rain gear needed for this day."
                  : "Keep waterproof accessories on hand for unexpected downpours."}
              </p>
            </div>
            <span className="text-[11px] text-slate-400 mt-2">
              Outdoor Rating: <strong className="text-amber-300 capitalize">{advice.outdoor_rating}</strong>
            </span>
          </div>

          {/* 3. Commute Tip */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-2">
                <Bike className="w-4 h-4 text-emerald-400" />
                Commute Advisory
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {advice.commute_tip}
              </p>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Note: {advice.outdoor_note}
            </p>
          </div>

          {/* 4. Health & Wellness */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-2">
                <HeartPulse className="w-4 h-4 text-rose-400" />
                Health & Wellness
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {advice.health_tip}
              </p>
            </div>
            <div className="text-[11px] text-slate-400 mt-2">
              Accessories: {advice.outfit.accessories.join(", ")}
            </div>
          </div>
        </div>
      )}

      {/* Weekly Pack List */}
      {packList && packList.length > 0 && (
        <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400 mr-2">Weekly Pack Essentials:</span>
          {packList.map((item, i) => (
            <span
              key={i}
              className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-300 text-xs border border-slate-700 flex items-center gap-1.5"
            >
              <Check className="w-3 h-3 text-sky-400" />
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
