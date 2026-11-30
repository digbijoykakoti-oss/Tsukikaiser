interface TopNavProps {
  onReplayIntro: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
];

export function TopNav({ onReplayIntro }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#040308]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 py-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          className="font-display text-base font-bold tracking-wider text-white uppercase transition-colors hover:text-purple-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 whitespace-nowrap shrink-0 sm:text-lg"
        >
          DIGBIJOY<span className="text-purple-400">.</span>
        </a>

        {/* Zone 2: Visible Navigation Links on All Viewports */}
        <nav aria-label="Primary navigation" className="flex items-center gap-3.5 sm:gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative py-1 text-xs font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-purple-400 transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Replay Intro Action (visible on sm+ screens, also available in footer) */}
        <div className="hidden sm:flex items-center shrink-0">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-purple-400/35 bg-purple-950/35 px-4 py-1.5 text-xs font-medium text-purple-200 transition-colors hover:border-purple-400 hover:bg-purple-900/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 whitespace-nowrap shrink-0"
          >
            Replay Intro
          </button>
        </div>
      </div>
    </header>
  );
}
