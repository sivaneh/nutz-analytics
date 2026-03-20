"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Site { id: string; domain: string; created_at: string; public: boolean; shared_links?: any[] }

export default function SitesPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => { fetchSites(); }, []);

  async function fetchSites() {
    const res = await fetch("/api/sites");
    if (res.ok) setSites(await res.json());
    setLoading(false);
  }

  async function addSite(e: React.FormEvent) {
    e.preventDefault(); setError(""); setAdding(true);
    const res = await fetch("/api/sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: newDomain }) });
    if (res.ok) { setNewDomain(""); setShowAdd(false); fetchSites(); } else { const d = await res.json(); setError(d.error || "Failed"); }
    setAdding(false);
  }

  async function deleteSite(id: string, domain: string) {
    if (!confirm(`Delete ${domain}? All data will be lost.`)) return;
    await fetch(`/api/sites?id=${id}`, { method: "DELETE" });
    fetchSites();
  }

  async function logout() { await supabase.auth.signOut(); router.push("/login"); router.refresh(); }

  return (
    <div className="min-h-screen bg-[var(--bg-base)] relative">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-[radial-gradient(ellipse_at_center,var(--accent-dim),transparent_70%)] opacity-30" />

      {/* Nav */}
      <nav className="relative border-b border-[var(--border)]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent)] to-emerald-600 flex items-center justify-center shadow-md shadow-[var(--accent-dim)]">
              <svg className="w-[18px] h-[18px] text-[#080a0c]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className="font-semibold text-[15px] tracking-tight">NutzAnalytics</span>
          </div>
          <button onClick={logout} className="text-[13px] text-[var(--text-2)] hover:text-[var(--text-0)] transition-colors">Sign out</button>
        </div>
      </nav>

      {/* Content */}
      <main className="relative max-w-5xl mx-auto px-5 sm:px-8 py-10">
        <div className="flex items-center justify-between mb-8 anim-fade-up">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">My Sites</h1>
            <p className="text-[13px] text-[var(--text-2)] mt-0.5">{sites.length} site{sites.length !== 1 ? "s" : ""} tracked</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-accent flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" d="M12 4v16m8-8H4" /></svg>
            Add Site
          </button>
        </div>

        {/* Add site panel */}
        {showAdd && (
          <div className="mb-8 card p-5 anim-fade-up">
            <form onSubmit={addSite} className="flex flex-col sm:flex-row items-end gap-3">
              <div className="flex-1 w-full">
                <label className="block text-[12px] font-medium text-[var(--text-2)] mb-1.5 ml-0.5">Domain</label>
                <input type="text" value={newDomain} onChange={(e) => setNewDomain(e.target.value)} placeholder="example.com" required
                  className="w-full px-4 py-2.5 bg-[var(--bg-raised)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all" />
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button type="submit" disabled={adding} className="btn-accent flex-1 sm:flex-none">{adding ? "Adding..." : "Add"}</button>
                <button type="button" onClick={() => { setShowAdd(false); setError(""); }} className="btn-ghost flex-1 sm:flex-none">Cancel</button>
              </div>
            </form>
            {error && <p className="text-[13px] text-[var(--red)] mt-3">{error}</p>}
          </div>
        )}

        {/* Sites grid */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="spinner" /></div>
        ) : sites.length === 0 && !showAdd ? (
          <div className="text-center py-20 anim-fade-up">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--accent-dim)] mb-5">
              <svg className="w-8 h-8 text-[var(--accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
            </div>
            <h2 className="text-[16px] font-semibold mb-1">No sites yet</h2>
            <p className="text-[13px] text-[var(--text-3)] mb-5">Add your first website to start tracking</p>
            <button onClick={() => setShowAdd(true)} className="btn-accent">+ Add your first site</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sites.map((site, i) => (
              <div key={site.id} className={`card group p-5 anim-fade-up d${Math.min(i + 1, 6)}`}>
                <Link href={`/${site.domain}`} className="block mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent)]/20 to-emerald-600/10 border border-[var(--accent)]/10 flex items-center justify-center">
                      <span className="text-[15px] font-bold text-[var(--accent)]">{site.domain.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[var(--text-0)] truncate group-hover:text-[var(--accent)] transition-colors">{site.domain}</p>
                      <p className="text-[11px] text-[var(--text-3)]">Added {new Date(site.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </Link>
                <div className="flex items-center gap-2 pt-3 border-t border-[var(--border)]">
                  <Link href={`/${site.domain}`} className="flex-1 text-center py-1.5 rounded-lg text-[12px] font-medium text-[var(--text-2)] hover:text-[var(--accent)] hover:bg-[var(--accent-dim)] transition-all">
                    Dashboard
                  </Link>
                  <Link href={`/${site.domain}/settings`} className="flex-1 text-center py-1.5 rounded-lg text-[12px] font-medium text-[var(--text-2)] hover:text-[var(--text-0)] hover:bg-[var(--bg-surface)] transition-all">
                    Settings
                  </Link>
                  <button onClick={() => deleteSite(site.id, site.domain)}
                    className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-[var(--text-3)] hover:text-[var(--red)] hover:bg-[var(--red)]/8 transition-all">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
