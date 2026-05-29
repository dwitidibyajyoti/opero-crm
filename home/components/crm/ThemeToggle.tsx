"use client";

import { Laptop, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useThemeMode } from "@/components/theme/useThemeMode";

export function ThemeToggle() {
  const { mode, setMode } = useThemeMode();

  const isLight = mode === "light";
  const isDark = mode === "dark";

  return (
    <div className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant={isLight ? "default" : "outline"}
        size="sm"
        onClick={() => setMode("light")}
        className="rounded-full"
      >
        <Sun className="mr-2 h-4 w-4" />
        Light
      </Button>
      <Button
        type="button"
        variant={isDark ? "default" : "outline"}
        size="sm"
        onClick={() => setMode("dark")}
        className="rounded-full"
      >
        <Moon className="mr-2 h-4 w-4" />
        Dark
      </Button>
      <Button
        type="button"
        variant={mode === "system" ? "default" : "outline"}
        size="sm"
        onClick={() => setMode("system")}
        className="rounded-full"
      >
        <Laptop className="mr-2 h-4 w-4" />
        System
      </Button>
    </div>
  );
}
