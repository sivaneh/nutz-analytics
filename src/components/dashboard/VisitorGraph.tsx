"use client";
import { useState, useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useStats } from "@/lib/use-stats";
import { formatMetricValue } from "@/lib/format";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import type { Period } from "@/lib/format";

function Arrow({ change, metric }: { change: number | null; metric: string }) {
  if (change === null || change === undefined) return null;
  const bad = metric === "bounce_rate" ? change > 0 : change < 0;
  const good = metric === "bounce_rate" ? change < 0 : change > 0;
  return (
    <span className={`mono inline-flex items-center gap-0.5 text-[12px] font-semibold ml-2 ${good ? "text-[var(--green)]" : bad ? "text-[var(--red)]" : "text-[var(--t3)]"}`}>
      {change > 0 ? "↑" : change < 0 ? "↓" : ""}{Math.abs(change)}%
    </span>
  );
}

function Tip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--bg-raised)] border border-[var(--border)] rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-[12px] text-[var(--t2)] mb-1">{label}</p>
      <p className="mono text-lg font-bold text-[var(--t0)]">{payload[0].value?.toLocaleString()}</p>
    </div>
  );
}

export default function VisitorGraph({ domain, share }: { domain: string; share?: string }) {
  const [metric, setMetric] = useState("visitors");
  const { data: top, loading: tl } = useStats("top-stats", { domain, share });
  const { data: graph, loading: gl } = useStats("main-graph", { domain, share }, { metric });

  const chartData = useMemo(() => {
    if (!graph?.labels) return [];
    return graph.labels.map((l: string, i: number) => ({ time: l, value: graph.data[i] || 0 }));
  }, [graph]);

  const stats = top?.stats || [];

  return (
    <div className="card anim d1 relative">
      {(tl || gl) && stats.length > 0 && <div className="loading-overlay"><div className="spinner" /></div>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 divide-x divide-[var(--border)]">
        {top && (
          <div className="flex items-center gap-3 px-6 py-5">
            <span className="pulse-dot" />
            <div>
              <p className="mono text-2xl font-bold text-[var(--t0)] leading-none">
                <AnimatedNumber value={top.currentVisitors} />
              </p>
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--t3)] mt-1.5 font-semibold">Current</p>
            </div>
          </div>
        )}
        {stats.map((s: any) => (
          <button key={s.metric} onClick={() => s.graphable && setMetric(s.metric)}
            className={`px-5 py-5 text-left transition-all duration-200 ${s.metric === metric ? "bg-[var(--accent-dim)]" : "hover:bg-[var(--bg-card-hover)]"}`}>
            <p className={`text-[11px] uppercase tracking-[0.08em] font-bold mb-2 transition-colors ${s.metric === metric ? "text-[var(--accent-text)]" : "text-[var(--t3)]"}`}>{s.name}</p>
            <div className="flex items-baseline flex-wrap gap-y-1">
              <span className="mono text-2xl font-bold leading-none tracking-tight">
                {formatMetricValue(s.metric, s.value)}
              </span>
              <Arrow change={s.change} metric={s.metric} />
            </div>
          </button>
        ))}
        {!stats.length && tl && <div className="col-span-full flex items-center justify-center py-10"><div className="spinner" /></div>}
      </div>

      <div className="border-t border-[var(--border)]" />

      <div className="px-5 pb-5 pt-3">
        <div className="h-[220px] sm:h-[280px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-line)" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="var(--chart-line)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeOpacity={0.5} vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: "var(--t3)", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} dy={10} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: "var(--t3)", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} dx={-6} />
                <Tooltip content={<Tip />} cursor={{ stroke: 'var(--accent)', strokeWidth: 1, strokeDasharray: '5 5', strokeOpacity: 0.5 }} />
                <Area type="monotone" dataKey="value" stroke="var(--chart-line)" strokeWidth={2.5} fill="url(#cg)" dot={false}
                  activeDot={{ r: 5, fill: "var(--accent)", stroke: "var(--bg-card)", strokeWidth: 3 }} animationDuration={500} />
              </AreaChart>
            </ResponsiveContainer>
          ) : !gl ? (
            <div className="h-full flex items-center justify-center text-[var(--t3)] text-sm">No data for this period</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
