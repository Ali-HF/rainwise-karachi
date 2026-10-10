import React from "react";
import { CloudRain, Sun, Cloud, Wind, AlertTriangle, ShieldCheck, Thermometer } from "lucide-react";

interface WeatherIconProps {
  condition: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ condition, className = "w-6 h-6", size = 24 }) => {
  switch (condition?.toLowerCase()) {
    case "heavy_rain":
    case "rain":
      return <CloudRain size={size} className={`text-sky-500 ${className}`} />;
    case "light_rain":
      return <CloudRain size={size} className={`text-cyan-400 ${className}`} />;
    case "hot":
      return <Thermometer size={size} className={`text-amber-500 ${className}`} />;
    case "windy":
      return <Wind size={size} className={`text-teal-400 ${className}`} />;
    case "cloudy":
    case "partly_cloudy":
      return <Cloud size={size} className={`text-slate-400 ${className}`} />;
    case "clear":
    default:
      return <Sun size={size} className={`text-amber-400 ${className}`} />;
  }
};
