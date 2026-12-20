"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClientSafe } from "@/lib/supabase/client";
import { ArrowLeft, LogOut, Save, User, Mail, Shield } from "lucide-react";

export default function SettingsClient({ email, name }: { email: string; name: string }) {
  const router = useRouter();
  const supabase = createClientSafe();
  const [displayName, setDisplayName] = useState(name);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setMsg(null);
    setErr(null);
    const { error } = await supabase.auth.updateUser({ data: { full_name: displayName } });
    setSaving(false);
    if (error) setErr(error.message);
    else {
      setMsg("Profile updated.");
      router.refresh();
    }
  };

  const onLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <button onClick={() => router.push("/app")} className="inline-flex items-center gap-2 text-sm text-[#a8a8a8] hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to chat
        </button>

        <div className="mt-6">
          <p className="text-xs font-medium tracking-[0.25em] text-[#8f8f8f]">SETTINGS</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Your account</h1>
          <p className="mt-2 text-sm text-[#a0a0a0]">Manage your profile and session.</p>
        </div>

        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-[#d6d6d6]">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-medium">Profile</h2>
                <p className="text-sm text-[#8f8f8f]">How NEXORA addresses you.</p>
              </div>
            </div>
            <form onSubmit={onSave} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-medium text-[#cfcfcf]">Display name</span>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="input-dark w-full rounded-xl px-4 py-3 text-sm"
                  placeholder="Your name"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-medium text-[#cfcfcf]">Email</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777]" />
                  <input
                    value={email}
                    disabled
                    className="input-dark w-full rounded-xl py-3 pl-10 pr-4 text-sm opacity-70"
                  />
                </div>
                <p className="mt-2 text-xs text-[#777]">Email is managed by Supabase authentication.</p>
              </label>

              {msg && <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">{msg}</div>}
              {err && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">{err}</div>}

              <button type="submit" disabled={saving} className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-[#d6d6d6]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-medium">Session</h2>
                <p className="text-sm text-[#8f8f8f]">Sign out of this device.</p>
              </div>
            </div>
            <div className="mt-5">
              <button onClick={onLogout} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-[#e6e6e6] hover:bg-white/[0.07] transition">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0d0d0d] p-6">
            <h2 className="text-base font-medium text-white">About NEXORA AI</h2>
            <p className="mt-2 text-sm leading-7 text-[#a0a0a0]">
              NEXORA AI is your premium assistant for chat, code, writing, analysis, and voice.
              Conversations are stored securely in your Supabase project with row-level security.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
