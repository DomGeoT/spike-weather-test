export type WeatherCondition =
  | "clear"
  | "partly_cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunderstorm";

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
  condition: WeatherCondition;
  conditionDescription: string;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  name?: string;
  country?: string;
}

export type ClothingCategory =
  | "outerwear"
  | "top"
  | "bottom"
  | "footwear"
  | "accessories";

export interface ClothingRecommendation {
  category: ClothingCategory;
  item: string;
  reason: string;
}

export type TemperatureUnit = "celsius" | "fahrenheit";
