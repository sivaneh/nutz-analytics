"use client";
import Panel, { PanelHeader } from "@/components/ui/Panel";
import { useStats } from "@/lib/use-stats";
import { barWidth, formatNumber } from "@/lib/format";
import { useDashboard } from "@/lib/dashboard-context";

export default function ConversionsPanel({ domain, share }: { domain: string; share?: string }) {
  const { data, loading } = useStats("conversions", { domain, share });
  const { addFilter } = useDashboard();
  const goals = data || [];
  const maxVal = Math.max(...goals.map((g: any) => g.uniques || 0), 1);

  return (
    <Panel className="anim d6">
      <PanelHeader><span className="text-[14px] font-bold text-[var(--t0)]">Goals</span></PanelHeader>
      <div className="overflow-y-auto relative">
        {loading && !data && <div className="flex justify-center py-14"><div className="spinner" /></div>}
        {loading && data && <div className="loading-overlay"><div className="spinner" /></div>}
        {goals.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--accent-dim)] flex items-center justify-center">
              <svg className="w-6 h-6 text-[var(--accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-2.77a6 6 0 018.46 0L21 21m-18-6h1.5M21 3v1.5M21 21v-6m0 0l-2.77-2.77a6 6 0 00-8.46 0L3 21m18-6h-1.5M12 9v6m3-3H9" /></svg>
            </div>
            <p className="text-sm text-[var(--t2)]">No goals configured</p>
          </div>
        ) : goals.length > 0 && (
          <div>
            <div className="flex items-center px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t3)]">
              <span className="flex-1">Goal</span>
              <span className="w-20 text-right">Uniques</span>
              <span className="w-16 text-right hidden sm:block">Total</span>
              <span className="w-16 text-right">CR</span>
            </div>
            <div className="px-3 pb-3 space-y-[3px]">
              {goals.map((g: any) => (
                <div key={g.name} onClick={() => addFilter({ key: "goal", value: g.name, label: g.name })}
                  className="group relative flex items-center px-3 py-2.5 rounded-[10px] hover:bg-[var(--bg-card-hover)] transition-all cursor-pointer">
                  <div className="absolute left-0 top-[4px] bottom-[4px] rounded-[10px]" style={{ width: `${barWidth(g.uniques, maxVal)}%`, background: "var(--bar-red)" }} />
                  <div className="relative flex items-center w-full z-[1]">
                    <span className="flex-1 text-[14px] text-[var(--t0)] truncate font-medium">{g.name}</span>
                    <span className="mono w-20 text-right text-[14px] font-semibold">{formatNumber(g.uniques)}</span>
                    <span className="mono w-16 text-right text-[14px] text-[var(--t2)] hidden sm:block">{g.total > 0 ? formatNumber(g.total) : "–"}</span>
                    <span className="mono w-16 text-right text-[14px] text-[var(--t2)]">{g.cr}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
