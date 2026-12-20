import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#111] p-8 text-center shadow-2xl">
        <p className="text-xs font-medium tracking-[0.25em] text-[#8f8f8f]">404</p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">This page doesn&apos;t exist</h1>
        <p className="mt-3 text-sm leading-7 text-[#a8a8a8]">
          The page you&apos;re looking for may have been moved or never existed.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/app" className="btn-primary rounded-full px-6 py-3 text-sm">
            Open NEXORA
          </Link>
          <Link href="/" className="rounded-full border border-white/15 px-6 py-3 text-sm text-[#e0e0e0] hover:bg-white/[0.05] transition">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
