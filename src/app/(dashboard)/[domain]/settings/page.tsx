"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function SettingsPage() {
  const params = useParams();
  const domain = decodeURIComponent(params.domain as string);
  const router = useRouter();
  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const [sharedLinks, setSharedLinks] = useState<any[]>([]);
  const [creatingLink, setCreatingLink] = useState(false);
  const [linkName, setLinkName] = useState("");
  const [siteId, setSiteId] = useState("");
  const [copied, setCopied] = useState("");
  const [goalType, setGoalType] = useState<"event" | "page">("event");
  const [goalValue, setGoalValue] = useState("");
  const [goalName, setGoalName] = useState("");

  useEffect(() => { fetchSiteData(); }, []);

  async function fetchSiteData() {
    const res = await fetch("/api/sites");
    if (res.ok) { const sites = await res.json(); const s = sites.find((s: any) => s.domain === domain); if (s) { setSiteId(s.id); setSharedLinks(s.shared_links || []); } }
  }

  async function createSharedLink() {
    setCreatingLink(true);
    await fetch("/api/sites", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, action: "create_shared_link", name: linkName || "Shared Dashboard" }) });
    setLinkName(""); fetchSiteData(); setCreatingLink(false);
  }

  function copy(text: string, key: string) { navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(""), 2000); }

  const snippet = `<script defer data-domain="${domain}" src="${appUrl}/tracker/script.js"></script>`;

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
        <Link href={`/${domain}`} className="inline-flex items-center gap-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--accent)] mb-8 transition-colors anim-fade-up">
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          Back to {domain}
        </Link>

        <h1 className="text-[22px] font-semibold tracking-tight mb-10 anim-fade-up d1">Settings for <span className="text-[var(--accent)]">{domain}</span></h1>

        {/* Tracker */}
        <section className="mb-10 anim-fade-up d2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-2)] mb-3">Tracker Script</h2>
          <p className="text-[13px] text-[var(--text-2)] mb-3">Add this to the <code className="text-[var(--accent)] bg-[var(--accent-dim)] px-1.5 py-0.5 rounded-md text-[12px] font-[var(--font-mono)]">&lt;head&gt;</code> of your website:</p>
          <div className="relative">
            <pre className="card p-4 text-[12px] text-[var(--text-1)] overflow-x-auto" style={{ fontFamily: 'var(--font-mono)' }}>{snippet}</pre>
            <button onClick={() => copy(snippet, "snippet")}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] font-medium text-[var(--text-2)] hover:text-[var(--text-0)] transition-all">
              {copied === "snippet" ? "✓ Copied" : "Copy"}
            </button>
          </div>
        </section>

        {/* Shared Links */}
        <section className="mb-10 anim-fade-up d3">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-2)] mb-3">Shared Links</h2>
          {sharedLinks.length > 0 && (
            <div className="space-y-2 mb-4">
              {sharedLinks.map((link) => {
                const url = `${appUrl}/share/${link.slug}`;
                return (
                  <div key={link.id} className="card flex items-center gap-3 p-3.5">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium truncate">{link.name}</p>
                      <p className="text-[11px] text-[var(--text-3)] truncate" style={{ fontFamily: 'var(--font-mono)' }}>{url}</p>
                    </div>
                    <button onClick={() => copy(url, link.id)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[11px] font-medium text-[var(--text-2)] hover:text-[var(--text-0)] transition-all shrink-0">
                      {copied === link.id ? "✓ Copied" : "Copy"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <input type="text" placeholder="Link name (optional)" value={linkName} onChange={(e) => setLinkName(e.target.value)}
                className="w-full px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all" />
            </div>
            <button onClick={createSharedLink} disabled={creatingLink || !siteId} className="btn-accent shrink-0">
              {creatingLink ? "Creating..." : "+ New Link"}
            </button>
          </div>
        </section>

        {/* Goals */}
        <section className="mb-10 anim-fade-up d4">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-2)] mb-3">Goals</h2>
          <div className="card p-5 space-y-3">
            <div className="flex gap-2">
              {(["event", "page"] as const).map((t) => (
                <button key={t} onClick={() => setGoalType(t)}
                  className={`px-3.5 py-[6px] rounded-[10px] text-[12.5px] font-medium transition-all ${
                    goalType === t ? "bg-[var(--accent)] text-[#080a0c]" : "bg-[var(--bg-raised)] text-[var(--text-2)] hover:text-[var(--text-0)]"
                  }`}>
                  {t === "event" ? "Custom Event" : "Page Visit"}
                </button>
              ))}
            </div>
            <input type="text" placeholder={goalType === "event" ? "Event name (e.g. Signup)" : "Page path (e.g. /register*)"} value={goalValue} onChange={(e) => setGoalValue(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--bg-raised)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all" />
            <input type="text" placeholder="Display name (optional)" value={goalName} onChange={(e) => setGoalName(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--bg-raised)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all" />
            <button disabled={!goalValue || !siteId} className="btn-accent">Add Goal</button>
          </div>
          <div className="card mt-3 p-4">
            <p className="text-[12px] text-[var(--text-3)]">
              <strong className="text-[var(--text-2)]">Custom events:</strong> Call <code className="text-[var(--accent)] bg-[var(--accent-dim)] px-1.5 py-0.5 rounded text-[11px]" style={{ fontFamily: 'var(--font-mono)' }}>plausible(&apos;EventName&apos;)</code> in your JS
            </p>
          </div>
        </section>

        {/* Danger */}
        <section className="anim-fade-up d5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--red)] mb-3">Danger Zone</h2>
          <div className="card border-[var(--red)]/15 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-[14px] font-medium">Delete this site</p>
              <p className="text-[12px] text-[var(--text-3)]">Permanently remove this site and all its data</p>
            </div>
            <button onClick={async () => { if (!confirm(`Delete ${domain}?`)) return; await fetch(`/api/sites?id=${siteId}`, { method: "DELETE" }); router.push("/sites"); }}
              className="px-4 py-2 rounded-xl bg-[var(--red)]/8 border border-[var(--red)]/15 text-[13px] font-medium text-[var(--red)] hover:bg-[var(--red)]/15 transition-all shrink-0">
              Delete Site
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
