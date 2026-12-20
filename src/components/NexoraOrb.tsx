"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { OrbState } from "@/types";

const stateConfig: Record<OrbState, { label: string; core: string; glow: string; ring: string; speed: number; scale: number[] }> = {
  idle:     { label: "Ready",     core: "from-[#f0f0f0] via-[#a8a8a8] to-[#5a5a5a]", glow: "rgba(200,200,200,0.35)", ring: "rgba(200,200,200,0.25)", speed: 5,   scale: [1, 1.04, 1] },
  listening:{ label: "Listening", core: "from-[#ffffff] via-[#cfcfcf] to-[#7a7a7a]", glow: "rgba(220,235,255,0.45)", ring: "rgba(180,210,255,0.35)", speed: 1.4, scale: [1, 1.12, 0.96, 1.08, 1] },
  thinking: { label: "Thinking",  core: "from-[#e8e8e8] via-[#b0b0b0] to-[#6a6a6a]", glow: "rgba(210,210,210,0.45)", ring: "rgba(255,255,255,0.35)", speed: 2.2, scale: [1, 1.06, 1] },
  speaking: { label: "Speaking",  core: "from-[#ffffff] via-[#d4d4d4] to-[#8a8a8a]", glow: "rgba(255,255,255,0.4)",  ring: "rgba(255,255,255,0.3)",  speed: 0.9, scale: [1, 1.1, 0.97, 1.07, 1] },
  error:    { label: "Error",     core: "from-[#f0b0b0] via-[#a07070] to-[#5a3a3a]", glow: "rgba(255,120,120,0.25)", ring: "rgba(255,120,120,0.25)", speed: 2.5, scale: [1, 1.02, 1] },
};

export function NexoraOrb({
  state = "idle",
  size = 220,
  className,
  showLabel = false,
}: {
  state?: OrbState;
  size?: number;
  className?: string;
  showLabel?: boolean;
}) {
  const cfg = stateConfig[state];
  const s = size;
  return (
    <div className={cn("relative flex flex-col items-center justify-center", className)} style={{ width: s, height: s + (showLabel ? 32 : 0) }}>
      <div className="relative flex items-center justify-center" style={{ width: s, height: s }}>
        {/* outer ambient */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: s * 1.1,
            height: s * 1.1,
            background: `radial-gradient(circle at 50% 50%, ${cfg.glow} 0%, transparent 70%)`,
            filter: "blur(18px)",
          }}
          animate={{ scale: cfg.scale, opacity: [0.55, 0.9, 0.55] }}
          transition={{ duration: cfg.speed, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* orbit ring 1 */}
        <motion.div
          className="absolute rounded-full border"
          style={{ width: s * 0.92, height: s * 0.92, borderColor: cfg.ring }}
          animate={{ rotate: 360, scale: state === "thinking" ? [1, 1.03, 1] : 1 }}
          transition={{ rotate: { duration: state === "thinking" ? 6 : 18, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity } }}
        >
          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
        </motion.div>

        {/* orbit ring 2 */}
        <motion.div
          className="absolute rounded-full border border-white/10"
          style={{ width: s * 0.74, height: s * 0.74 }}
          animate={{ rotate: -360 }}
          transition={{ duration: state === "thinking" ? 4 : 14, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute bottom-[12%] right-[10%] h-1 w-1 rounded-full bg-white/50" />
          <span className="absolute left-[8%] top-[30%] h-1 w-1 rounded-full bg-white/30" />
        </motion.div>

        {/* thinking arcs */}
        {state === "thinking" && (
          <motion.div
            className="absolute rounded-full"
            style={{
              width: s * 0.82,
              height: s * 0.82,
              background: "conic-gradient(from 0deg, transparent 0%, rgba(255,255,255,0.55) 10%, transparent 20%, transparent 50%, rgba(255,255,255,0.35) 60%, transparent 70%)",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
              WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
          />
        )}

        {/* listening/speaking ripples */}
        {(state === "listening" || state === "speaking") && [0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute rounded-full border border-white/20"
            style={{ width: s * 0.56, height: s * 0.56 }}
            initial={{ scale: 0.9, opacity: 0.6 }}
            animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
            transition={{ duration: state === "listening" ? 1.8 : 1.2, repeat: Infinity, delay: i * (state === "listening" ? 0.5 : 0.35), ease: "easeOut" }}
          />
        ))}

        {/* core shell */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: s * 0.56,
            height: s * 0.56,
            background: "radial-gradient(circle at 35% 30%, #3a3a3a 0%, #141414 45%, #050505 100%)",
            boxShadow: `0 0 0 1px rgba(255,255,255,0.12), 0 10px 50px rgba(0,0,0,0.7), 0 0 80px ${cfg.glow}`,
          }}
          animate={{ scale: cfg.scale }}
          transition={{ duration: cfg.speed, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* core bright layer */}
        <motion.div
          className={cn("absolute rounded-full bg-gradient-to-br", cfg.core)}
          style={{
            width: s * 0.44,
            height: s * 0.44,
            mixBlendMode: "screen",
            opacity: 0.85,
            filter: "blur(1px)",
          }}
          animate={{ scale: [1, 1.06, 1], opacity: [0.75, 0.95, 0.75] }}
          transition={{ duration: cfg.speed * 0.8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* inner core */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: s * 0.26,
            height: s * 0.26,
            background: "radial-gradient(circle at 35% 35%, #ffffff 0%, #d8d8d8 30%, #8a8a8a 65%, #3a3a3a 100%)",
            boxShadow: "0 0 30px rgba(255,255,255,0.55), inset 0 -8px 18px rgba(0,0,0,0.35)",
          }}
          animate={{ scale: state === "speaking" ? [1, 1.18, 0.95, 1.12, 1] : [1, 1.05, 1] }}
          transition={{ duration: state === "speaking" ? 0.7 : cfg.speed, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* specular highlight */}
        <div
          className="absolute rounded-full bg-white/50 blur-[2px]"
          style={{ width: s * 0.07, height: s * 0.04, top: "36%", left: "40%", transform: "rotate(-20deg)" }}
        />

        {/* bottom floor glow */}
        <div
          className="absolute bottom-[6%] left-1/2 -translate-x-1/2 rounded-full bg-white/20 blur-xl"
          style={{ width: s * 0.45, height: s * 0.08 }}
        />
      </div>

      {showLabel && (
        <div className="mt-3 flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#9a9a9a]">
          <span className={cn("h-1.5 w-1.5 rounded-full",
            state === "error" ? "bg-red-400" :
            state === "listening" ? "bg-sky-300" :
            state === "speaking" ? "bg-emerald-300" :
            "bg-[#cfcfcf]"
          )} style={{ boxShadow: `0 0 8px ${cfg.glow}` }} />
          {cfg.label}
        </div>
      )}
    </div>
  );
}
