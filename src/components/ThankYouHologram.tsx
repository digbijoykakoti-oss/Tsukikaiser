import { useRef } from 'react';

export function ThankYouHologram() {
  const tiltRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !tiltRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    const rx = (-ny * 14).toFixed(2);
    const ry = (nx * 16).toFixed(2);
    tiltRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handlePointerLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'rotateX(6deg) rotateY(-6deg)';
    }
  };

  return (
    <section
      aria-label="Thank you hologram"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="mx-auto flex max-w-[900px] flex-col items-center justify-center px-6 pb-20 pt-10"
    >
      <div className="scene-3d relative flex w-full max-w-lg flex-col items-center justify-center py-6">
        <div
          ref={tiltRef}
          className="preserve-3d relative flex w-full flex-col items-center will-change-transform"
          style={{
            transform: 'rotateX(6deg) rotateY(-6deg)',
            transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Lightweight Radial Ambient Aura (zero blur filter) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-64 w-80 -translate-y-1/2 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(147,51,234,0.28) 0%, transparent 70%)',
              transform: 'translateZ(-42px)',
            }}
          />

          {/* Spinning 3D Orbital Hologram Ring Behind Text */}
          <div
            aria-hidden="true"
            className="animate-holo-1 will-change-transform pointer-events-none absolute top-1/2 h-52 w-52 -translate-y-1/2 rounded-full border border-purple-400/45 shadow-[0_0_18px_rgba(168,85,247,0.35)]"
          />

          {/* Main 3D Holographic Chamfered Frame */}
          <div className="preserve-3d relative w-full max-w-md">
            <div
              aria-hidden="true"
              className="absolute inset-0 border border-purple-500/35 bg-purple-950/30 shadow-[0_0_32px_rgba(147,51,234,0.28)]"
              style={{
                transform: 'translateZ(-24px) translateY(8px)',
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            />

            <div
              aria-hidden="true"
              className="absolute -inset-[1.5px] bg-gradient-to-r from-purple-400/75 via-fuchsia-300/75 to-purple-500/75 opacity-80"
              style={{
                transform: 'translateZ(-4px)',
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            />

            <div
              className="relative overflow-hidden bg-gradient-to-b from-[#1e0b3f]/88 via-[#0e0521]/92 to-[#160830]/88 px-8 py-12 text-center shadow-[inset_0_0_32px_rgba(168,85,247,0.38),0_0_36px_rgba(147,51,234,0.32)]"
              style={{
                transform: 'translateZ(22px)',
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-25"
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

              <h2
                className="relative font-display text-4xl font-bold tracking-wider text-white uppercase sm:text-5xl"
                style={{ transform: 'translateZ(30px)' }}
              >
                Thank You
              </h2>

              <p
                className="relative mt-3 font-mono text-xs tracking-[0.26em] text-purple-200/90 uppercase"
                style={{ transform: 'translateZ(18px)' }}
              >
                For Visiting
              </p>
            </div>
          </div>

          {/* Upward Volumetric Hologram Light Cone (zero blur filter) */}
          <div
            aria-hidden="true"
            className="pointer-events-none -mt-2 h-24 w-72 opacity-50"
            style={{
              background:
                'linear-gradient(to top, rgba(192,132,252,0.5) 0%, rgba(147,51,234,0.16) 55%, transparent 100%)',
              clipPath: 'polygon(30% 100%, 70% 100%, 98% 0%, 2% 0%)',
              transform: 'translateZ(-14px)',
            }}
          />

          {/* 3D Hologram Emitter Pad */}
          <div
            aria-hidden="true"
            className="pointer-events-none -mt-3 flex items-center justify-center"
            style={{ transform: 'rotateX(75deg) translateZ(-20px)' }}
          >
            <div className="h-20 w-52 rounded-full border-2 border-purple-400/70 bg-purple-600/25 shadow-[0_0_24px_rgba(168,85,247,0.55)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
