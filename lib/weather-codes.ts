import type { WeatherCondition } from "@/lib/types";

interface WeatherConditionInfo {
  description: string;
  condition: WeatherCondition;
}

const WMO_CODES: Record<number, WeatherConditionInfo> = {
  0: { description: "Clear sky", condition: "clear" },
  1: { description: "Mainly clear", condition: "clear" },
  2: { description: "Partly cloudy", condition: "partly_cloudy" },
  3: { description: "Overcast", condition: "cloudy" },
  45: { description: "Fog", condition: "fog" },
  48: { description: "Depositing rime fog", condition: "fog" },
  51: { description: "Light drizzle", condition: "drizzle" },
  53: { description: "Moderate drizzle", condition: "drizzle" },
  55: { description: "Dense drizzle", condition: "drizzle" },
  56: { description: "Light freezing drizzle", condition: "drizzle" },
  57: { description: "Dense freezing drizzle", condition: "drizzle" },
  61: { description: "Slight rain", condition: "rain" },
  63: { description: "Moderate rain", condition: "rain" },
  65: { description: "Heavy rain", condition: "rain" },
  66: { description: "Light freezing rain", condition: "rain" },
  67: { description: "Heavy freezing rain", condition: "rain" },
  71: { description: "Slight snowfall", condition: "snow" },
  73: { description: "Moderate snowfall", condition: "snow" },
  75: { description: "Heavy snowfall", condition: "snow" },
  77: { description: "Snow grains", condition: "snow" },
  80: { description: "Slight rain showers", condition: "rain" },
  81: { description: "Moderate rain showers", condition: "rain" },
  82: { description: "Violent rain showers", condition: "rain" },
  85: { description: "Slight snow showers", condition: "snow" },
  86: { description: "Heavy snow showers", condition: "snow" },
  95: { description: "Thunderstorm", condition: "thunderstorm" },
  96: { description: "Thunderstorm with slight hail", condition: "thunderstorm" },
  99: { description: "Thunderstorm with heavy hail", condition: "thunderstorm" },
};

export function getWeatherCondition(code: number): WeatherConditionInfo {
  return WMO_CODES[code] ?? { description: "Unknown", condition: "cloudy" };
}
