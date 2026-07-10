"use client";

import { useEffect } from "react";

export function ForceDarkTheme() {
  useEffect(() => {
    const root = document.documentElement;

    // Force dark mode on mount
    root.classList.remove("light");
    root.classList.add("dark");

    // Restore user's actual theme when navigating away
    return () => {
      const stored = localStorage.getItem("clientlane_theme") || "system";
      root.classList.remove("light", "dark");

      if (stored === "light" || stored === "dark") {
        root.classList.add(stored);
      } else {
        // system theme fallback
        const prefersDark =
          window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        root.classList.add(prefersDark ? "dark" : "light");
      }
    };
  }, []);

  return null;
}
