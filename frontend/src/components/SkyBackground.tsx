interface SkyBackgroundProps {
  children: React.ReactNode
}

export function SkyBackground({ children }: SkyBackgroundProps) {
  return (
    <div
      className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #6bbfde 0%, #9dd4ea 45%, #c8e8f7 100%)' }}
    >
      {/* Decorative concentric arcs behind card */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[420px] h-[420px] rounded-full border border-white/20" />
        <div className="absolute w-[620px] h-[620px] rounded-full border border-white/15" />
        <div className="absolute w-[820px] h-[820px] rounded-full border border-white/10" />
      </div>

      {/* Cloud layer */}
      <div className="absolute bottom-0 left-0 right-0 h-56 pointer-events-none">
        <div className="absolute bottom-10 left-[-6%] w-80 h-28 bg-white/75 rounded-full blur-3xl" />
        <div className="absolute bottom-4 left-[12%] w-64 h-20 bg-white/65 rounded-full blur-2xl" />
        <div className="absolute bottom-14 left-[30%] w-96 h-32 bg-white/80 rounded-full blur-3xl" />
        <div className="absolute bottom-2 right-[18%] w-72 h-24 bg-white/65 rounded-full blur-2xl" />
        <div className="absolute bottom-10 right-[-4%] w-80 h-28 bg-white/75 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full">{children}</div>
    </div>
  )
}
