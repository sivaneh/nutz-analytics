"use client";
interface Tab { label: string; value: string }
export default function TabBar({ tabs, active, onChange }: { tabs: Tab[]; active: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-1">
      {tabs.map((t) => (
        <button key={t.value} onClick={() => onChange(t.value)}
          className={`relative px-3 py-1.5 text-[13.5px] font-semibold tracking-tight rounded-lg transition-all duration-200 ${
            active === t.value ? "text-[var(--t0)] bg-[var(--bg-surface)]" : "text-[var(--t2)] hover:text-[var(--t1)] hover:bg-[var(--bg-raised)]"
          }`}>{t.label}</button>
      ))}
    </div>
  );
}
