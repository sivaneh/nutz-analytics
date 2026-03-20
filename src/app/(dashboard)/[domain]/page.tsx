"use client";
import { useParams } from "next/navigation";
import { DashboardProvider, useDashboard } from "@/lib/dashboard-context";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import FilterBar from "@/components/dashboard/FilterBar";
import VisitorGraph from "@/components/dashboard/VisitorGraph";
import SourcesPanel from "@/components/dashboard/SourcesPanel";
import PagesPanel from "@/components/dashboard/PagesPanel";
import LocationsPanel from "@/components/dashboard/LocationsPanel";
import DevicesPanel from "@/components/dashboard/DevicesPanel";
import ConversionsPanel from "@/components/dashboard/ConversionsPanel";
import { useStats } from "@/lib/use-stats";

function DashboardInner({ domain }: { domain: string }) {
  const { data: topData } = useStats("top-stats", { domain });
  const { theme } = useDashboard();

  return (
    <div className="min-h-screen bg-[var(--bg-base)] transition-colors duration-300">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[350px] bg-[radial-gradient(ellipse_at_center,rgba(0,212,170,0.06),transparent_70%)] opacity-60" />

      <div className="relative w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8">
        <DashboardHeader domain={domain} currentVisitors={topData?.currentVisitors} />
        <FilterBar />
        <VisitorGraph domain={domain} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
          <SourcesPanel domain={domain} />
          <PagesPanel domain={domain} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 mt-5 sm:mt-6">
          <LocationsPanel domain={domain} />
          <DevicesPanel domain={domain} />
        </div>

        <div className="mt-5 sm:mt-6">
          <ConversionsPanel domain={domain} />
        </div>

        <footer className="flex flex-col sm:flex-row items-center justify-between py-8 sm:py-10 mt-6 sm:mt-8 border-t border-[var(--border)] gap-2">
          <span className="text-[12px] text-[var(--t3)]">Powered by NutzAnalytics</span>
          <div className="flex items-center gap-4 text-[11px] text-[var(--t3)]">
            <span className="mono">{new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })} IST</span>
            <span className="hidden sm:inline">⌨ D=Today W=Week M=Month R=Realtime T=Theme Esc=Clear</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const params = useParams();
  const domain = decodeURIComponent(params.domain as string);

  return (
    <DashboardProvider>
      <DashboardInner domain={domain} />
    </DashboardProvider>
  );
}
