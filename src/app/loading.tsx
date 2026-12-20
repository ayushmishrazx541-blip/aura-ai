export default function Loading() {
  return (
    <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-6">
      <div className="flex flex-col items-center gap-5">
        <div className="relative h-14 w-14">
          <div className="absolute inset-0 rounded-full border border-white/10" />
          <div className="absolute inset-0 rounded-full border-t border-white/70 animate-spin" />
          <div className="absolute inset-[10px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffffff_0%,#bdbdbd_35%,#5a5a5a_100%)] shadow-[0_0_24px_rgba(255,255,255,0.25)]" />
        </div>
        <p className="text-sm tracking-[0.2em] text-[#a8a8a8]">LOADING NEXORA</p>
      </div>
    </div>
  );
}
