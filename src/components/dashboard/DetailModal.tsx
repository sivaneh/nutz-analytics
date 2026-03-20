"use client";
import { useState, useEffect, useCallback } from "react";
import { useDashboard } from "@/lib/dashboard-context";
import { barWidth, formatNumber } from "@/lib/format";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  domain: string;
  type: string;
  keyLabel: string;
  barColor?: string;
  extra?: Record<string, string>;
  renderIcon?: (item: any) => React.ReactNode;
}

export default function DetailModal({ open, onClose, title, domain, type, keyLabel, barColor = "var(--bar-teal)", extra, renderIcon }: ModalProps) {
  const { period, filters } = useDashboard();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const LIMIT = 100;

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      domain, type, period, tz: "Asia/Kolkata", limit: String(LIMIT), offset: String(page * LIMIT),
      ...extra,
    });
    if (filters.length > 0) params.set("filters", JSON.stringify(filters.map((f) => ({ key: f.key, value: f.value }))));

    try {
      const res = await fetch(`/api/stats?${params}`);
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } catch {}
    setLoading(false);
  }, [domain, type, period, filters, page, extra]);

  useEffect(() => { if (open) fetchAll(); }, [open, fetchAll]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = search
    ? items.filter((i) => i.name?.toLowerCase().includes(search.toLowerCase()))
    : items;
  const maxVal = Math.max(...filtered.map((i) => i.visitors || 0), 1);

  // CSV export
  function exportCSV() {
    const header = `${keyLabel},Visitors\n`;
    const rows = filtered.map((i) => `"${i.name}",${i.visitors}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${domain}-${type}-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <h2 className="text-[16px] font-bold">{title}</h2>
          <div className="flex items-center gap-2">
            <button onClick={exportCSV} className="btn-ghost !py-2 !px-3 !text-[12px] flex items-center gap-1.5" title="Export CSV">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              CSV
            </button>
            <button onClick={onClose} className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--t2)] hover:text-[var(--t0)] transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-6 py-3 border-b border-[var(--border)]">
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${keyLabel.toLowerCase()}...`}
            className="w-full px-4 py-2.5 bg-[var(--bg-raised)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--t0)] placeholder-[var(--t3)] transition-all"
            autoFocus
          />
        </div>

        {/* Column headers */}
        <div className="flex justify-between px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t3)] border-b border-[var(--border)]">
          <span>{keyLabel}</span>
          <span>Visitors</span>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          {loading && !items.length ? (
            <div className="flex justify-center py-16"><div className="spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-[var(--t3)] text-sm">{search ? "No results match your search" : "No data"}</div>
          ) : (
            <div className="space-y-[3px]">
              {filtered.map((item, i) => (
                <div key={`${item.name}-${i}`} className="group relative flex items-center px-3 py-2.5 rounded-[10px] hover:bg-[var(--bg-card-hover)] transition-all cursor-pointer">
                  <div className="absolute left-0 top-[4px] bottom-[4px] rounded-[10px]" style={{ width: `${barWidth(item.visitors, maxVal)}%`, background: barColor }} />
                  <div className="relative flex items-center justify-between w-full z-[1]">
                    <div className="flex items-center gap-3 min-w-0">
                      {renderIcon && renderIcon(item)}
                      <span className="text-[14px] text-[var(--t0)] truncate font-medium">{item.name}</span>
                    </div>
                    <span className="mono text-[14px] font-semibold text-[var(--t0)] ml-4 shrink-0">{formatNumber(item.visitors)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer with count */}
        <div className="px-6 py-3 border-t border-[var(--border)] text-[12px] text-[var(--t3)]">
          {filtered.length} result{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
