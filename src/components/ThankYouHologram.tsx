import { useEffect, useRef, useState } from 'react';

export function ThankYouHologram() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !tiltRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    const rx = (-ny * 10).toFixed(2);
    const ry = (nx * 12).toFixed(2);
    tiltRef.current.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handlePointerLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'perspective(1000px) rotateX(4deg) rotateY(-4deg)';
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Thank you hologram"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="mx-auto flex max-w-[900px] flex-col items-center justify-center px-6 pb-20 pt-10"
    >
      <div className="relative flex w-full max-w-lg flex-col items-center justify-center py-6">
        <div
          ref={tiltRef}
          className="relative flex w-full flex-col items-center"
          style={{
            transform: 'perspective(1000px) rotateX(4deg) rotateY(-4deg)',
            transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Lightweight Radial Ambient Aura (zero blur filter) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 z-0 h-64 w-80 -translate-y-1/2 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(147,51,234,0.28) 0%, transparent 70%)',
            }}
          />

          {/* Spinning 3D Orbital Hologram Ring Behind Text (paused when off-screen) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 z-0 h-56 w-56 -translate-y-1/2 rounded-full border border-purple-400/40 shadow-[0_0_16px_rgba(168,85,247,0.3)] ${
              isVisible ? 'animate-holo-1 will-change-transform' : ''
            }`}
          />

          {/* Main 3D Holographic Chamfered Frame */}
          <div className="relative z-10 w-full max-w-md">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-y-2 border border-purple-500/35 bg-purple-950/30"
              style={{
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            />

            <div
              aria-hidden="true"
              className="absolute -inset-[1.5px] bg-gradient-to-r from-purple-400/75 via-fuchsia-300/75 to-purple-500/75 opacity-80"
              style={{
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            />

            <div
              className="relative overflow-hidden bg-gradient-to-b from-[#1e0b3f]/90 via-[#0e0521]/95 to-[#160830]/90 px-5 py-10 text-center shadow-[inset_0_0_26px_rgba(168,85,247,0.34),0_0_28px_rgba(147,51,234,0.28)] sm:px-8 sm:py-12"
              style={{
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(216,180,254,0.22) 0px, rgba(216,180,254,0.22) 1px, transparent 1px, transparent 4px)',
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-purple-200 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-purple-300 to-transparent"
              />

              <h2 className="relative font-display text-[clamp(22px,7vw,48px)] font-bold tracking-[0.06em] text-white uppercase sm:tracking-wider">
                Thank You
              </h2>

              <p className="relative mt-3 font-mono text-[clamp(10px,2.6vw,12px)] tracking-[0.18em] text-purple-200/90 uppercase sm:tracking-[0.26em]">
                For Visiting
              </p>
            </div>
          </div>

          {/* Upward Volumetric Hologram Light Cone */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-0 -mt-2 h-24 w-72 opacity-50"
            style={{
              background:
                'linear-gradient(to top, rgba(192,132,252,0.5) 0%, rgba(147,51,234,0.16) 55%, transparent 100%)',
              clipPath: 'polygon(30% 100%, 70% 100%, 98% 0%, 2% 0%)',
            }}
          />

          {/* 3D Hologram Emitter Pad */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-0 -mt-3 flex items-center justify-center"
            style={{ transform: 'perspective(600px) rotateX(75deg)' }}
          >
            <div className="h-20 w-52 rounded-full border-2 border-purple-400/70 bg-purple-600/25 shadow-[0_0_20px_rgba(168,85,247,0.45)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
