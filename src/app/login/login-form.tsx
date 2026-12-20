"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClientSafe } from "@/lib/supabase/client";
import { ArrowRight, Loader2, Mail, Lock } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/app";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = createClientSafe();
    if (!supabase) {
      setError("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push(next);
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-6 py-16 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(192,192,192,0.12),transparent_55%)]" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-10 flex items-center justify-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 to-white/0" />
            <span className="absolute inset-[2px] rounded-full bg-[#111]" />
            <span className="absolute h-2 w-2 rounded-full bg-[#d8d8d8] shadow-[0_0_12px_rgba(255,255,255,0.9)]" />
          </div>
          <span className="font-semibold tracking-[0.22em] text-[13px] text-[#e8e8e8]">NEXORA AI</span>
        </Link>

        <div className="rounded-3xl border border-white/10 bg-[#111111]/90 p-8 shadow-2xl backdrop-blur">
          <p className="text-xs font-medium tracking-[0.25em] text-[#8f8f8f]">WELCOME BACK</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">Sign in to NEXORA</h1>
          <p className="mt-2 text-sm text-[#a0a0a0]">Continue your conversations and pick up where you left off.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-[#cfcfcf]">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-dark w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-[#cfcfcf]">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-dark w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  placeholder="Your password"
                  autoComplete="current-password"
                />
              </div>
            </label>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#9a9a9a]">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-white underline underline-offset-4 hover:text-[#dcdcdc]">
              Create one
            </Link>
          </p>
        </div>
        <p className="mt-6 text-center text-xs text-[#666]">By continuing you agree to use NEXORA responsibly.</p>
      </div>
    </div>
  );
}
