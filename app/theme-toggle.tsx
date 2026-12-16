"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const storageKey = "io-landing-theme";
const themeChange = "io-landing-theme-change";
let sessionPreference: boolean | undefined;

function isDark() {
  try {
    return sessionPreference ?? (window.localStorage.getItem(storageKey) === "dark");
  } catch {
    return sessionPreference ?? false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(themeChange, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(themeChange, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useDarkTheme() {
  return useSyncExternalStore(subscribe, isDark, () => false);
}

export function ThemeToggle({ locale = "en" }: { locale?: "en" | "it" }) {
  const dark = useDarkTheme();
  const labels = locale === "it"
    ? { light: "Attiva il tema chiaro", dark: "Attiva il tema scuro" }
    : { light: "Switch to light theme", dark: "Switch to dark theme" };
  const label = dark ? labels.light : labels.dark;

  function toggle() {
    try {
      window.localStorage.setItem(storageKey, dark ? "light" : "dark");
      sessionPreference = undefined;
    } catch {
      sessionPreference = !dark;
    }
    window.dispatchEvent(new Event(themeChange));
  }

  return (
    <button
      type="button"
      className="site-theme-toggle"
      data-site-theme={dark ? "dark" : "light"}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {dark ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
    </button>
  );
}
