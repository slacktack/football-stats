"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "./icons";

const STORAGE_KEY = "touchline-theme";
const THEME_EVENT = "touchline-theme-change";

type Theme = "dark" | "light";

function subscribe(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  return () => window.removeEventListener(THEME_EVENT, callback);
}

function getThemeSnapshot(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "dark";
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getServerSnapshot);

  function setMode(mode: Theme) {
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.style.setProperty("color-scheme", mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {}
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button
      className={`icon-btn ${className}`}
      title={label}
      aria-label={label}
      onClick={() => setMode(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
    </button>
  );
}
