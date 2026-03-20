"use client";
import { useState } from "react";
import Panel, { PanelHeader } from "@/components/ui/Panel";
import TabBar from "@/components/ui/TabBar";
import ListReport from "@/components/ui/ListReport";
import WorldMap from "./WorldMap";
import { useStats } from "@/lib/use-stats";

function codeToFlag(code: string): string {
  if (!code || code.length !== 2) return "🌍";
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export default function LocationsPanel({ domain, share }: { domain: string; share?: string }) {
  const [tab, setTab] = useState("map");
  const { data, loading } = useStats("countries", { domain, share });
  const items = (data || []).map((i: any) => ({ ...i, flag: i.name?.length === 2 ? codeToFlag(i.name) : undefined }));

  return (
    <Panel className="anim d5">
      <PanelHeader>
        <TabBar tabs={[{ label: "Map", value: "map" }, { label: "Countries", value: "countries" }, { label: "Regions", value: "regions" }, { label: "Cities", value: "cities" }]} active={tab} onChange={setTab} />
      </PanelHeader>
      <div className="flex-1 overflow-y-auto min-h-[260px] relative">
        {loading && !data && <div className="flex justify-center py-14"><div className="spinner" /></div>}
        {loading && data && <div className="loading-overlay"><div className="spinner" /></div>}
        {tab === "map" && data && <WorldMap data={data} />}
        {tab !== "map" && data && <ListReport items={items} keyLabel={tab === "countries" ? "Country" : tab === "regions" ? "Region" : "City"} barColor="var(--bar-amber)" filterKey="country" />}
      </div>
    </Panel>
  );
}
