"use client";
import { useParams } from "next/navigation";
import { DashboardProvider, useDashboard } from "@/lib/dashboard-context";
import FilterBar from "@/components/dashboard/FilterBar";
import VisitorGraph from "@/components/dashboard/VisitorGraph";
import SourcesPanel from "@/components/dashboard/SourcesPanel";
import PagesPanel from "@/components/dashboard/PagesPanel";
import LocationsPanel from "@/components/dashboard/LocationsPanel";
import DevicesPanel from "@/components/dashboard/DevicesPanel";
import ConversionsPanel from "@/components/dashboard/ConversionsPanel";
import { periodLabel, type Period } from "@/lib/format";

const PERIODS: Period[] = ["day", "7d", "30d", "12mo"];

function SharedInner({ shareId }: { shareId: string }) {
  const { period, setPeriod } = useDashboard();

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[radial-gradient(ellipse_at_center,rgba(0,212,170,0.06),transparent_70%)] opacity-50" />
      <div className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 anim">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent)] to-emerald-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-[#0a0b10]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <h1 className="text-lg font-bold tracking-tight">Shared Dashboard</h1>
          </div>
          <div className="flex gap-1.5">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-all ${period === p ? "bg-[var(--accent)] text-[#0a0b10]" : "bg-[var(--bg-card)] border border-[var(--border)] text-[var(--t2)] hover:text-[var(--t0)]"}`}>
                {periodLabel(p)}
              </button>
            ))}
          </div>
        </header>

        <FilterBar />
        <VisitorGraph domain={shareId} share={shareId} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
          <SourcesPanel domain={shareId} share={shareId} />
          <PagesPanel domain={shareId} share={shareId} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
          <LocationsPanel domain={shareId} share={shareId} />
          <DevicesPanel domain={shareId} share={shareId} />
        </div>
        <div className="mt-5 sm:mt-6"><ConversionsPanel domain={shareId} share={shareId} /></div>
        <footer className="text-center py-10 text-[12px] text-[var(--t3)]">Powered by NutzAnalytics</footer>
      </div>
    </div>
  );
}

export default function SharedDashboard() {
  const params = useParams();
  const shareId = params.shareId as string;
  return (
    <DashboardProvider>
      <SharedInner shareId={shareId} />
    </DashboardProvider>
  );
}
