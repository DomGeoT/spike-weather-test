import type { WeatherData, ClothingRecommendation } from "@/lib/types";

export function getClothingRecommendations(
  weather: WeatherData
): ClothingRecommendation[] {
  const recommendations: ClothingRecommendation[] = [];
  const temp = weather.feelsLike;

  // --- Outerwear ---
  if (temp < 0) {
    recommendations.push({
      category: "outerwear",
      item: "Heavy winter coat",
      reason: "Feels-like temperature is below freezing",
    });
  } else if (temp < 10) {
    recommendations.push({
      category: "outerwear",
      item: "Winter coat",
      reason: "Cold conditions require a warm coat",
    });
  } else if (temp < 15) {
    recommendations.push({
      category: "outerwear",
      item: "Jacket or sweater",
      reason: "Cool weather — a jacket will keep you comfortable",
    });
  } else if (temp < 20) {
    recommendations.push({
      category: "outerwear",
      item: "Light jacket or cardigan",
      reason: "Mildly cool — a light layer is a good idea",
    });
  }
  // 20°C+ — no outerwear needed by default

  // --- Top ---
  if (temp < 10) {
    recommendations.push({
      category: "top",
      item: "Warm long-sleeve shirt or thermal layer",
      reason: "Cold temperatures call for warm base layers",
    });
  } else if (temp < 20) {
    recommendations.push({
      category: "top",
      item: "Long-sleeve shirt",
      reason: "Moderate temperatures — long sleeves are comfortable",
    });
  } else {
    recommendations.push({
      category: "top",
      item: "T-shirt or light top",
      reason: "Warm enough for short sleeves",
    });
  }

  // --- Bottom ---
  if (temp < 10) {
    recommendations.push({
      category: "bottom",
      item: "Warm trousers or jeans",
      reason: "Cold conditions — keep your legs warm",
    });
  } else if (temp < 20) {
    recommendations.push({
      category: "bottom",
      item: "Trousers or jeans",
      reason: "Moderate temperatures — standard legwear",
    });
  } else {
    recommendations.push({
      category: "bottom",
      item: "Shorts or light trousers",
      reason: "Warm weather — lightweight bottoms are comfortable",
    });
  }

  // --- Footwear ---
  if (
    weather.condition === "snow" ||
    weather.condition === "rain" ||
    weather.condition === "drizzle"
  ) {
    recommendations.push({
      category: "footwear",
      item: "Waterproof boots or shoes",
      reason: `${weather.conditionDescription} expected — keep your feet dry`,
    });
  } else if (temp < 10) {
    recommendations.push({
      category: "footwear",
      item: "Warm closed-toe shoes or boots",
      reason: "Cold weather — protect your feet from the chill",
    });
  } else if (temp >= 25) {
    recommendations.push({
      category: "footwear",
      item: "Breathable shoes or sandals",
      reason: "Hot weather — keep your feet cool",
    });
  } else {
    recommendations.push({
      category: "footwear",
      item: "Comfortable closed-toe shoes",
      reason: "Standard footwear for the conditions",
    });
  }

  // --- Accessories based on conditions ---

  // Cold weather accessories
  if (temp < 0) {
    recommendations.push(
      {
        category: "accessories",
        item: "Warm gloves",
        reason: "Sub-zero temperatures — protect your hands",
      },
      {
        category: "accessories",
        item: "Warm hat or beanie",
        reason: "Sub-zero temperatures — keep your head warm",
      },
      {
        category: "accessories",
        item: "Scarf",
        reason: "Sub-zero temperatures — protect your neck and face",
      }
    );
  } else if (temp < 10) {
    recommendations.push({
      category: "accessories",
      item: "Light gloves and a hat",
      reason: "Cold enough to warrant hand and head protection",
    });
  }

  // Rain/precipitation accessories
  if (
    weather.precipitation > 0 ||
    weather.condition === "rain" ||
    weather.condition === "drizzle" ||
    weather.condition === "thunderstorm"
  ) {
    recommendations.push({
      category: "accessories",
      item: "Umbrella",
      reason: `${weather.conditionDescription} — stay dry`,
    });

    if (weather.condition !== "drizzle") {
      recommendations.push({
        category: "outerwear",
        item: "Rain jacket or waterproof layer",
        reason: `${weather.conditionDescription} — waterproof outerwear recommended`,
      });
    }
  }

  // Wind accessories
  if (weather.windSpeed > 10) {
    recommendations.push({
      category: "outerwear",
      item: "Windbreaker",
      reason: `Wind speed is ${weather.windSpeed.toFixed(0)} m/s — a wind-resistant layer helps`,
    });
  }

  // Sun protection
  if (
    weather.condition === "clear" &&
    temp >= 20
  ) {
    recommendations.push(
      {
        category: "accessories",
        item: "Sunglasses",
        reason: "Clear skies and warm weather — protect your eyes",
      },
      {
        category: "accessories",
        item: "Sunscreen",
        reason: "Clear skies — protect your skin from UV",
      }
    );
    if (temp >= 25) {
      recommendations.push({
        category: "accessories",
        item: "Sun hat or cap",
        reason: "Hot and sunny — shade your head",
      });
    }
  }

  return recommendations;
}
