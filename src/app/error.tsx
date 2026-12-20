"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#111] p-8 text-center shadow-2xl">
        <p className="text-xs font-medium tracking-[0.25em] text-[#8f8f8f]">SOMETHING WENT WRONG</p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">NEXORA hit an unexpected error</h1>
        <p className="mt-3 text-sm leading-7 text-[#a8a8a8]">
          The error was logged locally. You can try again, or return to the home page.
        </p>
        {error.digest && <p className="mt-3 text-xs text-[#666]">Error ID: {error.digest}</p>}
        <div className="mt-8 flex items-center justify-center gap-3">
          <button onClick={reset} className="btn-primary rounded-full px-6 py-3 text-sm">
            Try again
          </button>
          <Link href="/" className="rounded-full border border-white/15 px-6 py-3 text-sm text-[#e0e0e0] hover:bg-white/[0.05] transition">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
