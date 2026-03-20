"use client";
import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { Period } from "@/lib/format";

// ─── Filter types ───
export interface Filter {
  key: string;       // e.g. "source", "page", "country", "browser", "os", "device"
  value: string;     // e.g. "Google", "/pricing", "IN"
  label?: string;    // Display label e.g. "🇮🇳 India"
}

// ─── Theme ───
export type Theme = "dark" | "light";

// ─── Context shape ───
interface DashboardCtx {
  // Period
  period: Period;
  setPeriod: (p: Period) => void;
  // Filters
  filters: Filter[];
  addFilter: (f: Filter) => void;
  removeFilter: (key: string) => void;
  clearFilters: () => void;
  // Comparison
  comparison: boolean;
  setComparison: (v: boolean) => void;
  // Theme
  theme: Theme;
  toggleTheme: () => void;
  // Realtime
  realtimeTick: number;
}

const Ctx = createContext<DashboardCtx | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [period, setPeriod] = useState<Period>("day");
  const [filters, setFilters] = useState<Filter[]>([]);
  const [comparison, setComparison] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [realtimeTick, setRealtimeTick] = useState(0);

  // Add filter (replace if same key exists)
  const addFilter = useCallback((f: Filter) => {
    setFilters((prev) => {
      const exists = prev.find((p) => p.key === f.key && p.value === f.value);
      if (exists) return prev; // already filtered
      return [...prev.filter((p) => p.key !== f.key), f];
    });
  }, []);

  const removeFilter = useCallback((key: string) => {
    setFilters((prev) => prev.filter((f) => f.key !== key));
  }, []);

  const clearFilters = useCallback(() => setFilters([]), []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      return next;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      // Escape — clear filters
      if (e.key === "Escape") { clearFilters(); return; }

      // Arrow keys — change period
      const periods: Period[] = ["realtime", "day", "7d", "30d", "month", "6mo", "12mo"];
      const idx = periods.indexOf(period);
      if (e.key === "ArrowLeft" && idx > 0) { setPeriod(periods[idx - 1]); return; }
      if (e.key === "ArrowRight" && idx < periods.length - 1) { setPeriod(periods[idx + 1]); return; }

      // D = today, R = realtime, W = week, M = month, T = toggle theme
      if (e.key === "d") setPeriod("day");
      if (e.key === "r") setPeriod("realtime");
      if (e.key === "w") setPeriod("7d");
      if (e.key === "m") setPeriod("30d");
      if (e.key === "t") toggleTheme();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [period, clearFilters, toggleTheme]);

  // Realtime auto-refresh every 30s
  useEffect(() => {
    if (period !== "realtime") return;
    const interval = setInterval(() => {
      setRealtimeTick((t) => t + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, [period]);

  return (
    <Ctx.Provider value={{ period, setPeriod, filters, addFilter, removeFilter, clearFilters, comparison, setComparison, theme, toggleTheme, realtimeTick }}>
      {children}
    </Ctx.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
}
