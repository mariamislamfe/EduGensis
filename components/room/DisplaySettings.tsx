"use client";

import { AArrowDown, AArrowUp, Contrast } from "lucide-react";
import { useStoredState } from "@/hooks/useStoredState";

export type Theme = "light" | "dark" | "contrast";

const THEMES: Theme[] = ["light", "dark", "contrast"];

const THEME_LABELS: Record<Theme, string> = {
  light: "فاتح",
  dark: "داكن",
  contrast: "تباين عالي",
};

export const TEXT_SIZES = ["text-lg", "text-xl", "text-2xl", "text-3xl", "text-4xl", "text-5xl"];

/** Theme and text size, remembered on the device for every room. */
export function useDisplaySettings() {
  const [theme, setTheme] = useStoredState<Theme>("display.theme", "light");
  const [size, setSize] = useStoredState("display.size", 2);

  return {
    theme,
    size: Math.min(Math.max(size, 0), TEXT_SIZES.length - 1),
    setTheme,
    setSize,
  };
}

type DisplaySettingsProps = ReturnType<typeof useDisplaySettings>;

export default function DisplaySettings({ theme, size, setTheme, setSize }: DisplaySettingsProps) {
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];

  return (
    <>
      <button
        type="button"
        onClick={() => setSize(size - 1)}
        disabled={size === 0}
        className="btn-ghost"
        aria-label="صغّر الخط"
      >
        <AArrowDown size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => setSize(size + 1)}
        disabled={size === TEXT_SIZES.length - 1}
        className="btn-ghost"
        aria-label="كبّر الخط"
      >
        <AArrowUp size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => setTheme(nextTheme)}
        className="btn-ghost"
        aria-label={`الألوان: ${THEME_LABELS[theme]}. اضغط للتغيير لـ ${THEME_LABELS[nextTheme]}`}
      >
        <Contrast size={18} aria-hidden="true" />
        <span className="hidden sm:inline">{THEME_LABELS[theme]}</span>
      </button>
    </>
  );
}
