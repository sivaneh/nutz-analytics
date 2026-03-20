"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/sites` } });
    if (error) { setError(error.message); setLoading(false); } else { setSuccess(true); setLoading(false); }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center anim-fade-up max-w-sm">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--accent-dim)] mb-5">
            <svg className="w-7 h-7 text-[var(--accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h1 className="text-[18px] font-semibold">Check your email</h1>
          <p className="text-[13px] text-[var(--text-2)] mt-2">We sent a confirmation link to <strong className="text-[var(--text-0)]">{email}</strong></p>
          <Link href="/login" className="inline-block mt-6 text-[13px] text-[var(--accent)] hover:underline font-medium">Back to sign in</Link>
        </div>
      </div>
    );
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
          <h1 className="text-[20px] font-semibold tracking-tight">Create your account</h1>
          <p className="text-[13px] text-[var(--text-2)] mt-1">Start tracking your website analytics</p>
        </div>
        <form onSubmit={handleSignup} className="space-y-4">
          {error && <div className="bg-[var(--red)]/8 border border-[var(--red)]/15 rounded-xl px-4 py-2.5 text-[13px] text-[var(--red)]">{error}</div>}
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-2)] mb-1.5 ml-0.5">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--text-2)] mb-1.5 ml-0.5">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
              className="w-full px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl text-[13px] text-[var(--text-0)] placeholder-[var(--text-3)] transition-all" placeholder="Min 6 characters" />
          </div>
          <button type="submit" disabled={loading} className="btn-accent w-full !py-2.5 !text-[14px] !rounded-xl mt-1">
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
        <p className="text-center text-[13px] text-[var(--text-3)] mt-7">
          Already have an account?{" "}<Link href="/login" className="text-[var(--accent)] hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
