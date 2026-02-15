# Research: Weather-Based Clothing Recommendations

## Change Request Summary

Build a website that checks the current weather at the user's current location and uses that information to recommend what sort of clothes to wear.

## Codebase Analysis

### Project Overview

This is a **fresh Next.js 16 project** created with `create-next-app`. It is essentially a scaffolded starter with no custom functionality yet. The project uses:

- **Next.js 16.1.6** (App Router)
- **React 19.2.3**
- **TypeScript 5**
- **Tailwind CSS 4** (via PostCSS plugin)
- **ESLint 9** with Next.js core-web-vitals and TypeScript configs

There are no existing API routes, no state management libraries, no testing frameworks, and no external API integrations.

### Files Analyzed

#### `package.json` - Project dependencies and scripts
- **Scripts**: `dev`, `build`, `start`, `lint` (standard Next.js scripts)
- **Dependencies**: Only `next`, `react`, `react-dom` (no additional libraries)
- **Dev Dependencies**: Tailwind CSS 4, TypeScript, ESLint with Next.js config
- **Notable**: No testing framework installed, no API client libraries, no state management

#### `app/layout.tsx` - Root layout component
- Uses `Geist` and `Geist_Mono` Google fonts via `next/font`
- Exports metadata with default "Create Next App" title/description
- Standard layout structure wrapping `{children}` in `<html>` and `<body>`
- Applies font CSS variables and `antialiased` class to body
- **Will need updating**: metadata (title, description) for the weather app

#### `app/page.tsx` - Home page component
- Currently displays the default Next.js starter template
- Uses `next/image` for logos
- Renders links to Vercel templates, Next.js docs, and deploy/documentation buttons
- Styled with Tailwind CSS utility classes
- Supports dark mode via `dark:` Tailwind variants
- **Will be completely replaced** with weather/clothing recommendation UI

#### `app/globals.css` - Global styles
- Imports Tailwind CSS (`@import "tailwindcss"`)
- Defines CSS custom properties for `--background` and `--foreground`
- Uses Tailwind `@theme inline` directive to register custom colors and fonts
- Has dark mode support via `prefers-color-scheme: dark` media query
- **May need additions** for weather-specific styling/animations

#### `next.config.ts` - Next.js configuration
- Empty configuration object (no custom settings)
- **Will need updating** if external API domains need to be allowlisted (e.g., for weather API image assets)

#### `tsconfig.json` - TypeScript configuration
- Targets ES2017 with strict mode enabled
- Uses bundler module resolution
- Has path alias `@/*` mapped to project root
- Includes `.next/types` for Next.js type support

#### `postcss.config.mjs` - PostCSS configuration
- Only plugin: `@tailwindcss/postcss` (Tailwind CSS 4)

#### `eslint.config.mjs` - ESLint configuration
- Uses Next.js core-web-vitals and TypeScript rule sets
- Standard ignore patterns for `.next`, `out`, `build`

#### `public/` - Static assets
- Contains default Next.js SVG assets: `next.svg`, `vercel.svg`, `globe.svg`, `window.svg`, `file.svg`
- Contains `favicon.ico`
- **Will need** weather-related icons/images (or use an icon library)

## Type Definitions

No custom types exist yet. The following types will need to be created:

### Weather Data Types (to be created)
```typescript
interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  condition: string; // e.g., 'rain', 'snow', 'clear', 'clouds'
}

interface Location {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

interface ClothingRecommendation {
  category: string; // e.g., 'outerwear', 'top', 'bottom', 'accessories'
  item: string;     // e.g., 'heavy winter coat', 't-shirt'
  reason: string;   // e.g., 'temperatures below freezing'
}
```

## Integration Points

### New Components Needed
1. **Weather display component** - Shows current weather conditions (temperature, description, icon)
2. **Clothing recommendation component** - Displays recommended clothing based on weather
3. **Location permission handler** - Manages browser geolocation API interaction
4. **Loading/error states** - Handle API loading, geolocation denial, and error scenarios

### New API Routes Needed
1. **`app/api/weather/route.ts`** - Server-side proxy to weather API (keeps API key secure)
   - Accepts latitude/longitude query parameters
   - Calls external weather API (e.g., OpenWeatherMap, WeatherAPI)
   - Returns weather data to the client

### External APIs Required
A weather data provider is needed. Common options:
- **OpenWeatherMap** (free tier: 1,000 calls/day, current weather data)
- **WeatherAPI.com** (free tier: 1,000,000 calls/month)
- **Open-Meteo** (completely free, no API key required, open source)

### Browser APIs Required
- **Geolocation API** (`navigator.geolocation.getCurrentPosition`) - To get the user's current location
- This requires HTTPS in production and user permission

### Environment Variables Needed
- `WEATHER_API_KEY` - API key for the chosen weather provider (unless using Open-Meteo)
- Should be stored in `.env.local` (already gitignored via `.env*` pattern)

## Clothing Recommendation Logic

The core feature logic needs to map weather conditions to clothing recommendations. Key factors:

1. **Temperature** - Primary driver for clothing weight/layers
   - Below 0°C / 32°F: Heavy winter gear (coat, gloves, hat, scarf, thermal layers)
   - 0-10°C / 32-50°F: Winter coat, warm layers
   - 10-15°C / 50-59°F: Jacket or sweater
   - 15-20°C / 59-68°F: Light jacket or long sleeves
   - 20-25°C / 68-77°F: T-shirt, light clothing
   - Above 25°C / 77°F: Light, breathable clothing, sun protection

2. **Rain/precipitation** - Waterproof gear, umbrella
3. **Wind** - Windbreaker, wind chill adjustment
4. **UV index** - Sunscreen, hat, sunglasses
5. **Humidity** - Breathable fabrics in high humidity

## Potential Challenges

1. **Geolocation permission denial** - Need a fallback (manual city search) if the user denies location access
2. **API key security** - Weather API keys must be kept server-side; the Next.js API route pattern handles this
3. **Temperature units** - Need to handle Celsius vs Fahrenheit (user preference or locale-based)
4. **Offline/error states** - Handle network failures gracefully
5. **Mobile responsiveness** - The app should work well on mobile since users will likely check it on the go
6. **Initial load experience** - Geolocation can be slow; need good loading states
7. **Weather API rate limits** - May need caching to avoid hitting free tier limits

## Existing Patterns & Conventions

- **App Router** pattern (Next.js 16) - all routing via `app/` directory
- **Tailwind CSS** for all styling - no CSS modules or styled-components
- **Dark mode** support via `dark:` variants and `prefers-color-scheme`
- **TypeScript** with strict mode - all code should be fully typed
- **Path aliases** - use `@/` to reference project root
- **Google Fonts** via `next/font` - Geist Sans and Geist Mono already configured

## Notes

- The project is a completely fresh Next.js starter - there is no existing business logic to work around
- The entire `page.tsx` content will be replaced with the weather app UI
- No testing framework is installed - may want to add one if tests are desired
- The project already has dark mode CSS infrastructure, which should be preserved and extended
- Consider using `next/font` icons or an icon library like `lucide-react` for weather icons
- The `@/` path alias is already configured and should be used for imports
