"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import * as topojson from "topojson-client";

const W = 480, H = 320;
const TOPO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const C2N: Record<string, string> = {
  AF:"004",AL:"008",DZ:"012",AO:"024",AR:"032",AM:"051",AU:"036",AT:"040",AZ:"031",
  BD:"050",BY:"112",BE:"056",BO:"068",BA:"070",BW:"072",BR:"076",BG:"100",CA:"124",
  CL:"152",CN:"156",CO:"170",CD:"180",CR:"188",HR:"191",CU:"192",CZ:"203",DK:"208",
  DO:"214",EC:"218",EG:"818",SV:"222",EE:"233",ET:"231",FI:"246",FR:"250",DE:"276",
  GH:"288",GR:"300",GT:"320",HN:"340",HU:"348",IS:"352",IN:"356",ID:"360",IR:"364",
  IQ:"368",IE:"372",IL:"376",IT:"380",JP:"392",JO:"400",KZ:"398",KE:"404",KR:"410",
  KW:"414",LV:"428",LB:"422",LY:"434",LT:"440",MY:"458",MX:"484",MA:"504",MZ:"508",
  MM:"104",NL:"528",NZ:"554",NG:"566",NO:"578",PK:"586",PA:"591",PY:"600",PE:"604",
  PH:"608",PL:"616",PT:"620",RO:"642",RU:"643",SA:"682",RS:"688",SG:"702",SK:"703",
  SI:"705",ZA:"710",ES:"724",LK:"144",SD:"729",SE:"752",CH:"756",SY:"760",TW:"158",
  TZ:"834",TH:"764",TR:"792",UA:"804",AE:"784",GB:"826",US:"840",UY:"858",VE:"862",
  VN:"704",ZM:"894",ZW:"716",
};

export default function WorldMap({ data }: { data: any[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [world, setWorld] = useState<any>(null);
  const [tip, setTip] = useState<any>(null);

  useEffect(() => { fetch(TOPO_URL).then((r) => r.json()).then(setWorld).catch(() => {}); }, []);

  const vMap = useMemo(() => {
    const m = new Map<string, any>();
    for (const item of data || []) { const n = C2N[item.name]; if (n) m.set(n, item); }
    return m;
  }, [data]);

  const maxV = useMemo(() => Math.max(...(data || []).map((d) => d.visitors), 1), [data]);

  useEffect(() => {
    if (!svgRef.current || !world) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const proj = d3.geoMercator().scale(76).translate([W / 2, H / 1.45]);
    const path = d3.geoPath().projection(proj);
    const countries = topojson.feature(world, world.objects.countries) as any;
    const cs = d3.scaleLinear<string>().domain([0, maxV]).range(["#1a1d2b", "#00d4aa"]);

    svg.selectAll("path").data(countries.features).enter().append("path")
      .attr("d", path as any)
      .attr("fill", (d: any) => { const c = vMap.get(String(d.id)); return c?.visitors > 0 ? cs(c.visitors) : "var(--bg-surface)"; })
      .attr("stroke", "var(--border)").attr("stroke-width", 0.4).attr("stroke-opacity", 0.6)
      .style("transition", "fill .3s").style("cursor", (d: any) => vMap.get(String(d.id))?.visitors ? "pointer" : "default")
      .on("mouseover", function (e: any, d: any) {
        d3.select(this).attr("stroke", "var(--accent)").attr("stroke-width", 1.5).attr("stroke-opacity", 1);
        const c = vMap.get(String(d.id));
        if (c) { const [x, y] = d3.pointer(e, svgRef.current?.parentNode); setTip({ x, y, ...c }); }
      })
      .on("mousemove", (e: any) => { const [x, y] = d3.pointer(e, svgRef.current?.parentNode); setTip((t: any) => t ? { ...t, x, y } : null); })
      .on("mouseout", function () { d3.select(this).attr("stroke", "var(--border)").attr("stroke-width", 0.4).attr("stroke-opacity", 0.6); setTip(null); });
  }, [world, vMap, maxV]);

  return (
    <div className="relative flex justify-center items-center px-3 py-4" style={{ minHeight: H }}>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: H }} />
      {tip && (
        <div className="absolute pointer-events-none bg-[var(--bg-raised)] border border-[var(--border)] rounded-xl px-4 py-2.5 shadow-2xl z-10"
          style={{ left: tip.x + 12, top: tip.y - 40, transform: "translateX(-50%)" }}>
          <div className="flex items-center gap-2">
            <span className="text-base">{tip.name?.length === 2 ? String.fromCodePoint(...[...tip.name.toUpperCase()].map((c: string) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "🌍"}</span>
            <span className="text-[13px] font-semibold text-[var(--t0)]">{tip.name}</span>
          </div>
          <p className="mono text-[15px] font-bold text-[var(--accent)] mt-0.5">{tip.visitors?.toLocaleString()} <span className="text-[11px] font-normal text-[var(--t2)]">visitors</span></p>
        </div>
      )}
      {!world && <div className="absolute inset-0 flex items-center justify-center"><div className="spinner" /></div>}
    </div>
  );
}
