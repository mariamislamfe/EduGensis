"use client";

import { useEffect, useState } from "react";

/** useState that is remembered in localStorage between visits. */
export function useStoredState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) setValue(JSON.parse(stored) as T);
    } catch {
      // Ignore unreadable values and keep the default.
    }
  }, [key]);

  const update = (next: T) => {
    setValue(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage can be unavailable (private mode, quota); the value still applies.
    }
  };

  return [value, update] as const;
}
