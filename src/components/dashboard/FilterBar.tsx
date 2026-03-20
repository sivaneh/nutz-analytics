"use client";
import { useDashboard } from "@/lib/dashboard-context";

export default function FilterBar() {
  const { filters, removeFilter, clearFilters } = useDashboard();

  if (filters.length === 0) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap mb-4 anim">
      <span className="text-[12px] font-semibold uppercase tracking-wider text-[var(--t3)]">Filtered by</span>
      {filters.map((f) => (
        <span key={f.key} className="filter-pill">
          <span className="text-[var(--t2)] font-normal">{f.key}:</span>
          {f.label || f.value}
          <button onClick={() => removeFilter(f.key)} title="Remove filter">
            <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
        </span>
      ))}
      {filters.length > 1 && (
        <button onClick={clearFilters} className="text-[12px] text-[var(--t2)] hover:text-[var(--red)] transition-colors ml-1">
          Clear all
        </button>
      )}
      <span className="text-[11px] text-[var(--t3)] ml-auto hidden sm:block">Press Esc to clear</span>
    </div>
  );
}
