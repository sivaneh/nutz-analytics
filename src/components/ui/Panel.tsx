"use client";
export default function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`card flex flex-col ${className}`}>{children}</div>;
}
export function PanelHeader({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">{children}</div>;
}
