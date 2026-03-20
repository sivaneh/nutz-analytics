"use client";
import { barWidth, formatNumber } from "@/lib/format";
import { useDashboard } from "@/lib/dashboard-context";

interface Item { name: string; visitors: number }
interface Props {
  items: Item[];
  keyLabel: string;
  valueLabel?: string;
  barColor?: string;
  filterKey?: string; // if set, clicking a row adds a filter
  renderIcon?: (item: Item) => React.ReactNode;
  maxItems?: number;
}

export default function ListReport({ items, keyLabel, valueLabel = "Visitors", barColor = "var(--bar-teal)", filterKey, renderIcon, maxItems = 9 }: Props) {
  const { addFilter } = useDashboard();
  const display = items.slice(0, maxItems);
  const maxVal = Math.max(...display.map((i) => i.visitors), 1);

  if (!display.length) {
    return <div className="flex items-center justify-center py-16 text-[var(--t3)] text-sm">No data yet</div>;
  }

  function handleClick(item: Item) {
    if (!filterKey) return;
    addFilter({ key: filterKey, value: item.name, label: item.name });
  }

  return (
    <div>
      <div className="flex justify-between px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t3)]">
        <span>{keyLabel}</span>
        <span>{valueLabel}</span>
      </div>
      <div className="px-3 pb-3 space-y-[3px]">
        {display.map((item) => (
          <div key={item.name} onClick={() => handleClick(item)}
            className={`group relative flex items-center px-3 py-2.5 rounded-[10px] hover:bg-[var(--bg-card-hover)] transition-all duration-150 ${filterKey ? "cursor-pointer" : ""}`}>
            <div className="absolute left-0 top-[4px] bottom-[4px] rounded-[10px] transition-all duration-500 ease-out"
              style={{ width: `${barWidth(item.visitors, maxVal)}%`, background: barColor }} />
            <div className="relative flex items-center justify-between w-full z-[1]">
              <div className="flex items-center gap-3 min-w-0">
                {renderIcon && renderIcon(item)}
                <span className="text-[14px] text-[var(--t0)] truncate font-medium">{item.name}</span>
                {filterKey && (
                  <svg className="w-3 h-3 text-[var(--t3)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                )}
              </div>
              <span className="mono text-[14px] font-semibold text-[var(--t0)] ml-4 shrink-0">{formatNumber(item.visitors)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
