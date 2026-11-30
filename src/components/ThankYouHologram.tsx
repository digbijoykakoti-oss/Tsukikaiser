import { useState } from 'react';

export function ThankYouHologram() {
  const [tilt, setTilt] = useState({ rx: 6, ry: -6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Number((-ny * 18).toFixed(2)),
      ry: Number((nx * 20).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 6, ry: -6 });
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
          className="preserve-3d animate-holo-flicker relative flex w-full flex-col items-center"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Ambient Purple Hologram Aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-56 w-80 -translate-y-1/2 rounded-full bg-purple-600/25 blur-3xl"
            style={{ transform: 'translateZ(-48px)' }}
          />

          {/* Spinning 3D Orbital Hologram Ring Behind Text */}
          <div
            aria-hidden="true"
            className="animate-holo-1 pointer-events-none absolute top-1/2 h-52 w-52 -translate-y-1/2 rounded-full border border-purple-400/45 shadow-[0_0_24px_rgba(168,85,247,0.45)]"
          />

          {/* Main 3D Holographic Chamfered Frame */}
          <div className="preserve-3d relative w-full max-w-md">
            {/* Back Extruded Hologram Plane */}
            <div
              aria-hidden="true"
              className="absolute inset-0 border border-purple-500/35 bg-purple-950/25 shadow-[0_0_55px_rgba(147,51,234,0.35)]"
              style={{
                transform: 'translateZ(-26px) translateY(8px)',
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            />

            {/* Glowing Hologram Edge Rim */}
            <div
              aria-hidden="true"
              className="absolute -inset-[1.5px] bg-gradient-to-r from-purple-400/75 via-fuchsia-300/75 to-purple-500/75 opacity-80 blur-[1px]"
              style={{
                transform: 'translateZ(-4px)',
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            />

            {/* Translucent Hologram Projection Surface */}
            <div
              className="relative overflow-hidden bg-gradient-to-b from-[#1e0b3f]/70 via-[#0e0521]/75 to-[#160830]/70 px-8 py-12 text-center backdrop-blur-sm shadow-[inset_0_0_42px_rgba(168,85,247,0.45),0_0_60px_rgba(147,51,234,0.4)]"
              style={{
                transform: 'translateZ(24px)',
                clipPath:
                  'polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px)',
              }}
            >
              {/* Holographic Horizontal Scanlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(216,180,254,0.22) 0px, rgba(216,180,254,0.22) 1px, transparent 1px, transparent 4px)',
                }}
              />

              {/* Top & Bottom Neon Rail Highlights */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-purple-200 to-transparent shadow-[0_0_14px_rgba(233,213,255,0.9)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-purple-300 to-transparent shadow-[0_0_14px_rgba(192,132,252,0.85)]"
              />

              {/* 3D Floating "Thank You" Hologram Typography */}
              <h2
                className="relative font-display text-4xl font-bold tracking-wider text-white uppercase drop-shadow-[0_0_26px_rgba(192,132,252,0.95)] sm:text-5xl"
                style={{ transform: 'translateZ(34px)' }}
              >
                Thank You
              </h2>

              <p
                className="relative mt-3 font-mono text-xs tracking-[0.26em] text-purple-200/90 uppercase drop-shadow-[0_0_12px_rgba(168,85,247,0.8)]"
                style={{ transform: 'translateZ(20px)' }}
              >
                For Visiting
              </p>
            </div>
          </div>

          {/* Upward Volumetric Hologram Light Cone */}
          <div
            aria-hidden="true"
            className="pointer-events-none -mt-2 h-24 w-72 opacity-50 blur-md"
            style={{
              background:
                'linear-gradient(to top, rgba(192,132,252,0.6) 0%, rgba(147,51,234,0.2) 55%, transparent 100%)',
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
            <div className="h-20 w-52 rounded-full border-2 border-purple-400/70 bg-purple-600/25 shadow-[0_0_40px_rgba(168,85,247,0.75)]" />
            <div className="absolute h-10 w-24 rounded-full bg-purple-300/60 blur-md" />
          </div>
        </div>
      </div>
    </section>
  );
}
