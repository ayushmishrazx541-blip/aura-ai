import Link from "next/link";
import { ArrowRight, Sparkles, MessageSquare, Code2, Mic, Shield, Zap, Image as ImageIcon } from "lucide-react";
import { NexoraOrb } from "@/components/NexoraOrb";

const features = [
  { icon: MessageSquare, title: "Intelligent chat", desc: "Natural, context-aware conversations that help you think, plan, and create." },
  { icon: Code2, title: "Code & build", desc: "Generate, explain, and debug code with clear, production-minded answers." },
  { icon: Mic, title: "Voice ready", desc: "Speak naturally. NEXORA listens and responds with voice when you want it." },
  { icon: ImageIcon, title: "Understand more", desc: "Analyze images and documents to extract insight, summaries, and answers." },
  { icon: Zap, title: "Fast & focused", desc: "A clean, distraction-free workspace designed for real work." },
  { icon: Shield, title: "Private by design", desc: "Your conversations are tied to your account and protected with RLS." },
];

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080808] text-white">
      {/* background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(192,192,192,0.14)_0%,rgba(192,192,192,0.04)_35%,transparent_70%)] blur-2xl" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_20%,#000_60%,transparent_100%)]" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 to-white/0" />
            <span className="absolute inset-[2px] rounded-full bg-[#111]" />
            <span className="absolute h-2 w-2 rounded-full bg-[#d8d8d8] shadow-[0_0_12px_rgba(255,255,255,0.9)]" />
          </div>
          <span className="font-semibold tracking-[0.22em] text-[13px] text-[#e8e8e8]">NEXORA AI</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="hidden sm:inline-flex rounded-full px-4 py-2 text-sm text-[#cfcfcf] transition hover:text-white">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-6 pb-20 pt-10 lg:px-10 lg:pt-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs tracking-wide text-[#cfcfcf]">
          <Sparkles className="h-3.5 w-3.5 text-[#d8d8d8]" />
          <span>Your intelligent workspace</span>
        </div>

        <div className="mt-10 grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-6">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-medium tracking-[0.28em] text-[#9a9a9a]">MEET NEXORA</p>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Intelligence,
              <span className="block bg-gradient-to-b from-white via-[#d8d8d8] to-[#7f7f7f] bg-clip-text text-transparent">refined.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#b8b8b8] sm:text-lg">
              NEXORA AI is a premium assistant for thinking, building, and creating.
              Chat, code, write, analyze, and speak &mdash; all in one beautifully crafted space.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/signup" className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm">
                Start chatting <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.02] px-7 py-3.5 text-sm text-[#e0e0e0] transition hover:border-white/30 hover:bg-white/[0.05]">
                I have an account
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-6 text-xs text-[#8a8a8a]">
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />Secure auth</span>
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#c0c0c0]" />Real AI responses</span>
              <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#c0c0c0]" />Voice enabled</span>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-[520px] items-center justify-center py-6">
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08)_0%,transparent_65%)]" />
            <NexoraOrb state="idle" size={340} />
          </div>
        </div>

        <div className="mt-20 w-full">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.25em] text-[#8f8f8f]">CAPABILITIES</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Built for how you actually work.</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="group rounded-2xl border border-white/[0.07] bg-[#111111] p-6 transition duration-300 hover:border-white/15 hover:bg-[#141414]">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#d6d6d6]">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-medium text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#a8a8a8]">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 w-full rounded-3xl border border-white/10 bg-gradient-to-b from-[#151515] to-[#0f0f0f] p-8 sm:p-12 text-center silver-glow">
          <p className="text-xs font-medium tracking-[0.25em] text-[#9a9a9a]">READY WHEN YOU ARE</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your next great idea starts here.</h2>
          <p className="mx-auto mt-4 max-w-xl text-[#a8a8a8]">Create an account and start a conversation with NEXORA in seconds.</p>
          <Link href="/signup" className="btn-primary mt-8 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm">
            Create free account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] px-6 py-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 text-xs text-[#777] sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="font-semibold tracking-[0.18em] text-[#a8a8a8]">NEXORA AI</span>
            <span className="text-[#444]">/</span>
            <span>Premium AI assistant</span>
          </div>
          <p>&copy; {new Date().getFullYear()} NEXORA AI. Built with care.</p>
        </div>
      </footer>
    </div>
  );
}
