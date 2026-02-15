import { NextRequest, NextResponse } from "next/server";
import { getCached, setCache, getCacheKey } from "@/lib/api-cache";
import { getWeatherCondition } from "@/lib/weather-codes";
import type { WeatherData } from "@/lib/types";

const CACHE_TTL_MS = 60_000;

interface OpenMeteoCurrentWeather {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json(
      { error: "Missing required parameters: lat, lng" },
      { status: 400 }
    );
  }

  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return NextResponse.json(
      { error: "lat and lng must be valid numbers" },
      { status: 400 }
    );
  }

  const cacheKey = getCacheKey("weather", lat, lng);
  const cached = getCached<WeatherData>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&wind_speed_unit=ms`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch weather data from upstream" },
        { status: 502 }
      );
    }

    const data: OpenMeteoCurrentWeather = await response.json();
    const current = data.current;
    const { description, condition } = getWeatherCondition(current.weather_code);

    const weather: WeatherData = {
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      condition,
      conditionDescription: description,
    };

    setCache(cacheKey, weather, CACHE_TTL_MS);
    return NextResponse.json(weather);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch weather data from upstream" },
      { status: 502 }
    );
  }
}
