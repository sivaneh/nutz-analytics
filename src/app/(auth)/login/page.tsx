"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); }
    else { router.push("/sites"); router.refresh(); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[radial-gradient(ellipse_at_center,var(--accent-dim),transparent_70%)] opacity-50" />
      <div className="relative w-full max-w-[380px] anim-fade-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--accent)] to-emerald-600 shadow-lg shadow-[var(--accent-dim)] mb-5">
            <svg className="w-7 h-7 text-[#080a0c]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h1 className="text-[20px] font-semibold tracking-tight">Welcome back</h1>
          <p className="text-[13px] text-[var(--text-2)] mt-1">Sign in to your analytics</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && <div className="bg-[var(--red)]/8 border border-[var(--red)]/15 rounded-xl px-4 py-2.5 text-[13px] text-[var(--red)]">{error}</div>}
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-2)] mb-1.5 ml-0.5">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all"
              placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-2)] mb-1.5 ml-0.5">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="w-full px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all"
              placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="btn-accent w-full !py-2.5 !text-[14px] !rounded-xl mt-1">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="text-center text-[13px] text-[var(--text-3)] mt-7">
          Don&apos;t have an account?{" "}<Link href="/signup" className="text-[var(--accent)] hover:underline font-medium">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
