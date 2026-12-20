"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClientSafe } from "@/lib/supabase/client";
import { ArrowRight, Loader2, Mail, Lock, User } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const supabase = createClientSafe();
    if (!supabase) {
      setError("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    const origin = window.location.origin;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: { full_name: name },
      },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    // If email confirmation is disabled, session exists and we can go straight in.
    if (data.session) {
      router.push("/app");
      router.refresh();
      return;
    }
    setInfo("Account created. Check your email to confirm your address, then sign in.");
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
          <p className="text-xs font-medium tracking-[0.25em] text-[#8f8f8f]">GET STARTED</p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">Create your account</h1>
          <p className="mt-2 text-sm text-[#a0a0a0]">A few seconds to a smarter workspace.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-[#cfcfcf]">Name</span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-dark w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>
            </label>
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
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-dark w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
              </div>
            </label>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                {info}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#9a9a9a]">
            Already have an account?{" "}
            <Link href="/login" className="text-white underline underline-offset-4 hover:text-[#dcdcdc]">
              Sign in
            </Link>
          </p>
        </div>
        <p className="mt-6 text-center text-xs text-[#666]">Your data stays in your own Supabase project.</p>
      </div>
    </div>
  );
}
