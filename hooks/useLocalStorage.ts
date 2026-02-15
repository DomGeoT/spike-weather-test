"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T) => void] {
  const cachedRaw = useRef<string | null | undefined>(undefined);
  const cachedParsed = useRef<T>(initialValue);
  const versionRef = useRef(0);

  const getSnapshot = useCallback((): T => {
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return cachedParsed.current;
    }

    if (raw === cachedRaw.current) {
      return cachedParsed.current;
    }

    cachedRaw.current = raw;
    if (raw !== null) {
      try {
        cachedParsed.current = JSON.parse(raw) as T;
      } catch {
        cachedParsed.current = initialValue;
      }
    } else {
      cachedParsed.current = initialValue;
    }
    return cachedParsed.current;
  }, [key, initialValue]);

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const handler = (e: StorageEvent) => {
        if (e.key === key) onStoreChange();
      };
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    },
    [key]
  );

  const storedValue = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => initialValue
  );

  const setValue = useCallback(
    (value: T) => {
      try {
        const serialized = JSON.stringify(value);
        window.localStorage.setItem(key, serialized);
        cachedRaw.current = serialized;
        cachedParsed.current = value;
      } catch {
        // localStorage unavailable
      }
      versionRef.current += 1;
      window.dispatchEvent(
        new StorageEvent("storage", { key })
      );
    },
    [key]
  );

  return [storedValue, setValue];
}
