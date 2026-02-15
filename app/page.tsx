"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useLocationSearch } from "@/hooks/useLocationSearch";
import { useWeather } from "@/hooks/useWeather";
import { useClothingRecommendation } from "@/hooks/useClothingRecommendation";
import { useTemperatureUnit } from "@/hooks/useTemperatureUnit";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useWeatherTheme } from "@/hooks/useWeatherTheme";
import type { GeoLocation, ClothingCategory } from "@/lib/types";

import { WeatherBackground } from "@/app/components/WeatherBackground";
import { Header } from "@/app/components/Header";
import { SearchPanel } from "@/app/components/SearchPanel";
import { WeatherCard } from "@/app/components/WeatherCard";
import { RecommendationList } from "@/app/components/RecommendationList";
import { LoadingSkeleton } from "@/app/components/LoadingSkeleton";
import { ErrorNotice } from "@/app/components/ErrorNotice";

export default function Home() {
  const geo = useGeolocation();
  const locationSearch = useLocationSearch();
  const { unit, toggleUnit, formatTemperature } = useTemperatureUnit();
  const [savedLocation, setSavedLocation] = useLocalStorage<GeoLocation | null>(
    "last-location",
    null
  );
  const [selectedLocation, setSelectedLocation] = useState<GeoLocation | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [geoRequested, setGeoRequested] = useState(false);

  // Request geolocation on mount
  useEffect(() => {
    if (!geoRequested) {
      setGeoRequested(true);
      geo.requestLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show search if geolocation fails and no saved location
  useEffect(() => {
    if (geo.error && !savedLocation && !selectedLocation) {
      setShowSearch(true);
    }
  }, [geo.error, savedLocation, selectedLocation]);

  // Determine active location: selected city > geolocation > saved
  const activeLocation = selectedLocation ?? geo.location ?? savedLocation;

  const { weather, loading: weatherLoading, error: weatherError, refetch } =
    useWeather(
      activeLocation?.latitude ?? null,
      activeLocation?.longitude ?? null
    );

  const recommendations = useClothingRecommendation(weather);
  const theme = useWeatherTheme(weather?.condition ?? null);
  const reducedMotion = useReducedMotion();

  function handleSelectLocation(loc: GeoLocation) {
    setSelectedLocation(loc);
    setSavedLocation(loc);
    setShowSearch(false);
    setSearchQuery("");
    locationSearch.search("");
  }

  function handleSearchInput(value: string) {
    setSearchQuery(value);
    locationSearch.search(value);
  }

  const locationName =
    activeLocation?.name ??
    (activeLocation
      ? `${activeLocation.latitude.toFixed(2)}, ${activeLocation.longitude.toFixed(2)}`
      : null);

  const isLoading = geo.loading || (weatherLoading && !weather);

  // Group recommendations by category
  const grouped = recommendations.reduce(
    (acc, rec) => {
      const list = acc[rec.category] ?? [];
      list.push(rec);
      acc[rec.category] = list;
      return acc;
    },
    {} as Partial<Record<ClothingCategory, typeof recommendations>>
  );

  return (
    <div className="relative min-h-screen overflow-hidden">
      <WeatherBackground theme={theme} reducedMotion={!!reducedMotion} />

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 150, damping: 20 }}
        className="relative z-10 mx-auto max-w-2xl px-4 py-8 lg:max-w-3xl"
      >
        <Header
          unit={unit}
          onToggleUnit={toggleUnit}
          onToggleSearch={() => setShowSearch(!showSearch)}
          onRefresh={refetch}
          showRefresh={!!activeLocation}
          theme={theme}
        />

        {/* City search */}
        <AnimatePresence>
          {showSearch && (
            <SearchPanel
              query={searchQuery}
              onQueryChange={handleSearchInput}
              results={locationSearch.results}
              loading={locationSearch.loading}
              error={locationSearch.error}
              onSelectLocation={handleSelectLocation}
              theme={theme}
            />
          )}
        </AnimatePresence>

        {/* Error states */}
        <AnimatePresence>
          {geo.error && !activeLocation && (
            <ErrorNotice
              type="warning"
              message={geo.error}
              hint="Try searching for a city instead."
              theme={theme}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {weatherError && (
            <ErrorNotice
              type="error"
              message={weatherError}
              theme={theme}
            />
          )}
        </AnimatePresence>

        {/* Loading / Weather display */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <LoadingSkeleton
              key="loading"
              message={geo.loading ? "Locating you..." : "Loading weather..."}
              theme={theme}
            />
          ) : weather && activeLocation ? (
            <motion.div
              key="weather"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <WeatherCard
                weather={weather}
                locationName={locationName}
                formatTemperature={formatTemperature}
                theme={theme}
              />
              <RecommendationList grouped={grouped} theme={theme} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.main>
    </div>
  );
}
