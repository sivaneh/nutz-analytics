"use client";
import { useState } from "react";
import Link from "next/link";
import { useDashboard } from "@/lib/dashboard-context";
import { periodLabel, type Period } from "@/lib/format";

const PERIODS: { label: string; value: Period; shortcut: string }[] = [
  { label: "Realtime", value: "realtime", shortcut: "R" },
  { label: "Today", value: "day", shortcut: "D" },
  { label: "Last 7 days", value: "7d", shortcut: "W" },
  { label: "Last 30 days", value: "30d", shortcut: "M" },
  { label: "Month to Date", value: "month", shortcut: "" },
  { label: "Last 6 months", value: "6mo", shortcut: "" },
  { label: "Last 12 months", value: "12mo", shortcut: "" },
];

export default function DashboardHeader({ domain, currentVisitors }: { domain: string; currentVisitors?: number }) {
  const { period, setPeriod, comparison, setComparison, theme, toggleTheme } = useDashboard();
  const [open, setOpen] = useState(false);
  const now = new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", year: "numeric" });

  // Navigate to prev/next period
  const periods: Period[] = ["realtime", "day", "7d", "30d", "month", "6mo", "12mo"];
  const idx = periods.indexOf(period);
  function prev() { if (idx > 0) setPeriod(periods[idx - 1]); }
  function next() { if (idx < periods.length - 1) setPeriod(periods[idx + 1]); }

  return (
    <header className="relative z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 anim">
      {/* Left */}
      <div className="flex items-center gap-4">
        <Link href="/sites" className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--accent)] to-emerald-600 shadow-lg shadow-[var(--accent-dim)] hover:scale-105 transition-transform">
          <span className="text-base font-bold text-[#0a0b10]">{domain.charAt(0).toUpperCase()}</span>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-[var(--t0)] tracking-tight">{domain}</h1>
          <div className="flex items-center gap-2.5 mt-1">
            <span className="pulse-dot" />
            <span className="text-[13px] text-[var(--t2)]">
              <strong className="text-[var(--t0)] font-semibold mono">{currentVisitors ?? 0}</strong> current visitor{(currentVisitors ?? 0) !== 1 ? "s" : ""}
            </span>
            {period === "realtime" && <span className="text-[11px] text-[var(--accent)] font-medium">LIVE</span>}
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <span className="text-[12px] text-[var(--t3)] hidden lg:block mr-1">{now} IST</span>

        {/* Comparison toggle */}
        <button onClick={() => setComparison(!comparison)} title="Toggle comparison"
          className={`flex items-center justify-center w-9 h-9 rounded-xl border transition-all ${comparison ? "border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]" : "border-[var(--border)] bg-[var(--bg-card)] text-[var(--t2)] hover:text-[var(--t0)] hover:border-[var(--border-hover)]"}`}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </button>

        {/* Theme toggle */}
        <button onClick={toggleTheme} title={`Switch to ${theme === "dark" ? "light" : "dark"} (T)`}
          className="flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--t2)] hover:text-[var(--t0)] hover:border-[var(--border-hover)] transition-all">
          {theme === "dark" ? (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
          )}
        </button>

        {/* Prev/Next arrows */}
        <div className="flex">
          <button onClick={prev} disabled={idx <= 0}
            className="flex items-center justify-center w-9 h-9 rounded-l-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--t2)] hover:text-[var(--t0)] disabled:opacity-30 transition-all">
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
          <button onClick={next} disabled={idx >= periods.length - 1}
            className="flex items-center justify-center w-9 h-9 rounded-r-xl border border-l-0 border-[var(--border)] bg-[var(--bg-card)] text-[var(--t2)] hover:text-[var(--t0)] disabled:opacity-30 transition-all">
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none"><path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
        </div>

        {/* Period dropdown */}
        <div className="relative">
          <button onClick={() => setOpen(!open)}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[14px] font-semibold text-[var(--t0)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)] transition-all min-w-[160px] justify-between">
            {periodLabel(period)}
            <svg className="w-4 h-4 text-[var(--t3)]" viewBox="0 0 16 16" fill="none"><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          {open && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
              <div className="absolute top-full right-0 mt-2 w-[240px] bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-2xl shadow-black/50 z-50 py-2 anim">
                {PERIODS.map((p) => (
                  <button key={p.value} onClick={() => { setPeriod(p.value); setOpen(false); }}
                    className={`flex w-full items-center justify-between px-4 py-3 text-[14px] font-medium transition-colors ${
                      p.value === period ? "text-[var(--accent-text)] bg-[var(--accent-dim)]" : "text-[var(--t1)] hover:text-[var(--t0)] hover:bg-[var(--bg-card-hover)]"
                    }`}>
                    <div className="flex items-center">
                      {p.value === period && <span className="w-2 h-2 rounded-full bg-[var(--accent)] mr-3" />}
                      {p.label}
                    </div>
                    {p.shortcut && <kbd className="text-[11px] text-[var(--t3)] bg-[var(--bg-surface)] px-1.5 py-0.5 rounded">{p.shortcut}</kbd>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Settings */}
        <Link href={`/${domain}/settings`}
          className="flex items-center justify-center w-10 h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-[var(--t2)] hover:text-[var(--t0)] hover:border-[var(--border-hover)] transition-all">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </Link>
      </div>
    </header>
  );
}
