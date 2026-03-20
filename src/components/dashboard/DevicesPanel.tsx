"use client";
import { useState } from "react";
import Panel, { PanelHeader } from "@/components/ui/Panel";
import TabBar from "@/components/ui/TabBar";
import ListReport from "@/components/ui/ListReport";
import { useStats } from "@/lib/use-stats";
import { getBrowserIcon, getOSIcon } from "@/lib/favicons";

export default function DevicesPanel({ domain, share }: { domain: string; share?: string }) {
  const [tab, setTab] = useState("browsers");
  const { data, loading } = useStats(tab, { domain, share });

  const filterKeyMap: Record<string, string> = { browsers: "browser", os: "os", devices: "device" };

  function renderIcon(item: { name: string }) {
    if (tab === "devices") return null;
    const url = tab === "browsers" ? getBrowserIcon(item.name) : getOSIcon(item.name);
    if (url) return <img src={url} alt="" className="source-icon" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />;
    return null;
  }

  return (
    <Panel className="anim d6">
      <PanelHeader>
        <TabBar tabs={[{ label: "Browsers", value: "browsers" }, { label: "OS", value: "os" }, { label: "Devices", value: "devices" }]} active={tab} onChange={setTab} />
      </PanelHeader>
      <div className="flex-1 overflow-y-auto min-h-[240px] relative">
        {loading && !data && <div className="flex justify-center py-14"><div className="spinner" /></div>}
        {loading && data && <div className="loading-overlay"><div className="spinner" /></div>}
        {data && <ListReport items={data} keyLabel={tab === "browsers" ? "Browser" : tab === "os" ? "Operating System" : "Device"} barColor="var(--bar-teal)" filterKey={filterKeyMap[tab]} renderIcon={renderIcon} />}
      </div>
    </Panel>
  );
}
