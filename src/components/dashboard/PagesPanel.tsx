"use client";
import { useState } from "react";
import Panel, { PanelHeader } from "@/components/ui/Panel";
import TabBar from "@/components/ui/TabBar";
import ListReport from "@/components/ui/ListReport";
import DetailModal from "./DetailModal";
import { useStats } from "@/lib/use-stats";

export default function PagesPanel({ domain, share }: { domain: string; share?: string }) {
  const [tab, setTab] = useState("pages");
  const [modal, setModal] = useState(false);
  const { data, loading } = useStats("pages", { domain, share }, { pageType: tab });
  return (
    <>
      <Panel className="anim d4">
        <PanelHeader>
          <TabBar tabs={[{ label: "Top Pages", value: "pages" }, { label: "Entry", value: "entry-pages" }, { label: "Exit", value: "exit-pages" }]} active={tab} onChange={setTab} />
          <button onClick={() => setModal(true)} className="text-[11px] font-semibold uppercase tracking-widest text-[var(--t3)] hover:text-[var(--accent)] transition-colors">Details →</button>
        </PanelHeader>
        <div className="flex-1 overflow-y-auto min-h-[240px] relative">
          {loading && !data && <div className="flex justify-center py-14"><div className="spinner" /></div>}
          {loading && data && <div className="loading-overlay"><div className="spinner" /></div>}
          {data && <ListReport items={data} keyLabel="Page" barColor="var(--bar-amber)" filterKey="page" />}
        </div>
      </Panel>
      <DetailModal open={modal} onClose={() => setModal(false)} title={`All ${tab === "pages" ? "Pages" : tab === "entry-pages" ? "Entry Pages" : "Exit Pages"}`} domain={domain} type="pages" keyLabel="Page" barColor="var(--bar-amber)" extra={{ pageType: tab }} />
    </>
  );
}
