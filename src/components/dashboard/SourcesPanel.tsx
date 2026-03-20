"use client";
import { useState } from "react";
import Panel, { PanelHeader } from "@/components/ui/Panel";
import TabBar from "@/components/ui/TabBar";
import ListReport from "@/components/ui/ListReport";
import DetailModal from "@/components/dashboard/DetailModal";
import { useStats } from "@/lib/use-stats";
import { getSourceFavicon } from "@/lib/favicons";
import type { Period } from "@/lib/format";

const TABS = [
  { label: "Channels", value: "channels" },
  { label: "Sources", value: "sources" },
  { label: "UTM Medium", value: "utm_medium" },
  { label: "UTM Source", value: "utm_source" },
  { label: "UTM Campaign", value: "utm_campaign" },
];

export default function SourcesPanel({ domain, share }: { domain: string; share?: string }) {
  const [tab, setTab] = useState("sources");
  const [modal, setModal] = useState(false);
  const { data, loading } = useStats("sources", { domain, share });

  function renderIcon(item: { name: string }) {
    if (item.name === "Direct / None") {
      return <svg className="w-4 h-4 text-[var(--t2)] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>;
    }
    const url = getSourceFavicon(item.name);
    if (url) return <img src={url} alt="" className="source-icon" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />;
    return null;
  }

  return (
    <>
      <Panel className="anim d3">
        <PanelHeader>
          <TabBar tabs={TABS.slice(0, 2)} active={tab} onChange={setTab} />
          <button onClick={() => setModal(true)} className="text-[11px] font-semibold uppercase tracking-widest text-[var(--t3)] hover:text-[var(--accent)] transition-colors">Details →</button>
        </PanelHeader>
        <div className="flex-1 overflow-y-auto min-h-[240px] relative">
          {loading && !data && <div className="flex justify-center py-14"><div className="spinner" /></div>}
          {loading && data && <div className="loading-overlay"><div className="spinner" /></div>}
          {data && <ListReport items={data} keyLabel="Source" barColor="var(--bar-blue)" filterKey="source" renderIcon={renderIcon} />}
        </div>
      </Panel>
      <DetailModal open={modal} onClose={() => setModal(false)} title="All Sources" domain={domain} type="sources" keyLabel="Source" barColor="var(--bar-blue)" renderIcon={renderIcon} />
    </>
  );
}
