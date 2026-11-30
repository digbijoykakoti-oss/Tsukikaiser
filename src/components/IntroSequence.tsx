import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';

type IntroStage = 'scanning' | 'granted' | 'welcome';

interface IntroSequenceProps {
  onComplete: () => void;
}

const RING_RADIUS = 104;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [stage, setStage] = useState<IntroStage>('scanning');
  const onCompleteRef = useRef(onComplete);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);
  const progressCircleRef = useRef<SVGCircleElement | null>(null);
  const tiltContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      if (progressTextRef.current) progressTextRef.current.textContent = '100';
      if (progressCircleRef.current) progressCircleRef.current.style.strokeDashoffset = '0';
    }

    let progressFrame = 0;
    let lastPct = -1;
    const startTime = performance.now();
    const scanDuration = 2800;

    const tickProgress = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / scanDuration);
      const eased = 1 - Math.pow(1 - linear, 1.35);
      const pct = Math.min(100, Math.round(eased * 100));

      if (pct !== lastPct && progressTextRef.current) {
        lastPct = pct;
        progressTextRef.current.textContent = String(pct);
      }
      if (progressCircleRef.current) {
        const offset = RING_CIRCUMFERENCE - eased * RING_CIRCUMFERENCE;
        progressCircleRef.current.style.strokeDashoffset = offset.toFixed(2);
      }

      if (linear < 1) {
        progressFrame = window.requestAnimationFrame(tickProgress);
      }
    };

    if (!prefersReducedMotion) {
      progressFrame = window.requestAnimationFrame(tickProgress);
    }

    const grantedTimer = window.setTimeout(() => {
      setStage('granted');
    }, 2950);

    const welcomeTimer = window.setTimeout(() => {
      setStage('welcome');
    }, 4700);

    const completeTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, 6900);

    return () => {
      window.cancelAnimationFrame(progressFrame);
      window.clearTimeout(grantedTimer);
      window.clearTimeout(welcomeTimer);
      window.clearTimeout(completeTimer);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !tiltContainerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    const rx = (-ny * 6).toFixed(2);
    const ry = (nx * 8).toFixed(2);
    tiltContainerRef.current.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handlePointerLeave = () => {
    if (tiltContainerRef.current) {
      tiltContainerRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
    }
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => {
        if (stage === 'welcome') {
          onCompleteRef.current();
        }
      }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#04020a] px-4 select-none"
      role="dialog"
      aria-label="Biometric scanning sequence"
    >
      {/* Lightweight Radial Glow Backdrop (no CSS mask-image compositing pass) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              stage === 'granted'
                ? 'radial-gradient(rgba(74,222,128,0.24) 1px, transparent 1px)'
                : 'radial-gradient(rgba(192,132,252,0.24) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background:
              stage === 'granted'
                ? 'radial-gradient(circle 340px at 50% 50%, rgba(34,197,94,0.28) 0%, rgba(16,185,129,0.08) 46%, rgba(4,2,10,0.96) 80%)'
                : 'radial-gradient(circle 340px at 50% 50%, rgba(168,85,247,0.34) 0%, rgba(126,34,206,0.12) 46%, rgba(4,2,10,0.96) 80%)',
          }}
        />
      </div>

      {/* HUD Stage */}
      <div className="relative z-10 flex w-full max-w-4xl items-center justify-center">
        <div
          ref={tiltContainerRef}
          className="flex w-full items-center justify-center"
          style={{
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <AnimatePresence mode="wait">
            {/* STAGE 1: PURPLE BIOMETRIC FINGERPRINT HUD (MATCHING REFERENCE IMAGE) */}
            {stage === 'scanning' && (
              <motion.div
                key="stage-scanning"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.005 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="relative flex w-full flex-col items-center"
              >
                {/* Symmetrical Circuit Traces + 4 Diagonal Cross-Beams */}
                <svg
                  viewBox="0 0 900 420"
                  className="pointer-events-none absolute left-1/2 top-1/2 w-[900px] max-w-[100vw] -translate-x-1/2 -translate-y-1/2"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M0 112 L195 112 L255 172" stroke="rgba(168,85,247,0.45)" strokeWidth="1.4" />
                  <path d="M0 308 L195 308 L255 248" stroke="rgba(168,85,247,0.45)" strokeWidth="1.4" />
                  <path d="M900 112 L705 112 L645 172" stroke="rgba(168,85,247,0.45)" strokeWidth="1.4" />
                  <path d="M900 308 L705 308 L645 248" stroke="rgba(168,85,247,0.45)" strokeWidth="1.4" />

                  <line x1="215" y1="36" x2="318" y2="139" stroke="rgba(216,180,254,0.6)" strokeWidth="1.6" />
                  <circle cx="215" cy="36" r="4.5" fill="rgba(192,132,252,0.9)" />

                  <line x1="685" y1="36" x2="582" y2="139" stroke="rgba(216,180,254,0.6)" strokeWidth="1.6" />
                  <circle cx="685" cy="36" r="4.5" fill="rgba(192,132,252,0.9)" />

                  <line x1="215" y1="384" x2="318" y2="281" stroke="rgba(216,180,254,0.6)" strokeWidth="1.6" />
                  <circle cx="215" cy="384" r="4.5" fill="rgba(192,132,252,0.9)" />

                  <line x1="685" y1="384" x2="582" y2="281" stroke="rgba(216,180,254,0.6)" strokeWidth="1.6" />
                  <circle cx="685" cy="384" r="4.5" fill="rgba(192,132,252,0.9)" />
                </svg>

                {/* Concentric Purple HUD Circle Assembly */}
                <div className="relative flex h-72 w-72 items-center justify-center sm:h-[340px] sm:w-[340px]">
                  {/* Outer Rotating Segmented HUD Arcs */}
                  <div className="animate-radar-sweep backface-hidden absolute inset-0 will-change-transform">
                    <svg viewBox="0 0 360 360" className="h-full w-full" aria-hidden="true">
                      <circle
                        cx="180"
                        cy="180"
                        r="172"
                        fill="none"
                        stroke="rgba(168,85,247,0.38)"
                        strokeWidth="2"
                        strokeDasharray="90 36 45 36"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="160"
                        fill="none"
                        stroke="rgba(192,132,252,0.5)"
                        strokeWidth="3.5"
                        strokeDasharray="72 40 24 38"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="146"
                        fill="none"
                        stroke="rgba(168,85,247,0.72)"
                        strokeWidth="8"
                        strokeDasharray="16 8 10 8 24 10"
                      />
                    </svg>
                  </div>

                  {/* Counter-Rotating Radial Gear Ticks & 3 Concentric Dot-Matrix Halos */}
                  <div className="animate-holo-reverse backface-hidden absolute inset-0 will-change-transform">
                    <svg viewBox="0 0 360 360" className="h-full w-full" aria-hidden="true">
                      <circle
                        cx="180"
                        cy="180"
                        r="131"
                        fill="none"
                        stroke="rgba(216,180,254,0.52)"
                        strokeWidth="9"
                        strokeDasharray="1.8 4.4"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="108"
                        fill="none"
                        stroke="rgba(233,213,255,0.55)"
                        strokeWidth="2.2"
                        strokeDasharray="1.5 5.5"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="100"
                        fill="none"
                        stroke="rgba(216,180,254,0.5)"
                        strokeWidth="2"
                        strokeDasharray="1.5 5"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="92"
                        fill="none"
                        stroke="rgba(192,132,252,0.45)"
                        strokeWidth="1.8"
                        strokeDasharray="1.5 4.8"
                      />
                    </svg>
                  </div>

                  {/* Intense Neon White-Purple Glowing Ring + Live Progress */}
                  <svg
                    viewBox="0 0 260 260"
                    className="absolute inset-4 h-[calc(100%-32px)] w-[calc(100%-32px)] -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="130"
                      cy="130"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="rgba(192,132,252,0.42)"
                      strokeWidth="6"
                    />
                    <circle
                      ref={progressCircleRef}
                      cx="130"
                      cy="130"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="url(#purpleBiometricGrad)"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={RING_CIRCUMFERENCE}
                    />
                    <defs>
                      <linearGradient id="purpleBiometricGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="55%" stopColor="#e879f9" />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Central Luminous Purple Glass Sphere + Fingerprint */}
                  <div className="relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-purple-200/90 bg-[radial-gradient(circle_at_50%_40%,rgba(168,85,247,0.52),rgba(24,8,48,0.92)_74%)] shadow-[0_0_24px_rgba(192,132,252,0.75)] sm:h-40 sm:w-40">
                    <svg
                      viewBox="0 0 100 112"
                      className="h-24 w-24 text-purple-100"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M50 18 C32 18, 22 30, 22 48 L22 74" strokeOpacity="0.88" />
                      <path d="M50 18 C68 18, 78 30, 78 48 L78 68" strokeOpacity="0.88" />
                      <path d="M30 84 L30 48 C30 35, 38 26, 50 26 C62 26, 70 35, 70 48 L70 80" strokeOpacity="0.96" />
                      <path d="M38 90 L38 49 C38 40, 43 34, 50 34 C57 34, 62 40, 62 49 L62 86" />
                      <path d="M46 94 L46 50 C46 45, 48 42, 50 42 C52 42, 54 45, 54 50 L54 91" />
                      <path d="M22 82 L22 88" strokeOpacity="0.65" />
                      <path d="M78 76 L78 84" strokeOpacity="0.65" />
                    </svg>

                    {/* Active Sweeping Purple Laser Line */}
                    <div className="animate-scan-beam backface-hidden will-change-transform pointer-events-none absolute inset-x-0 h-9 bg-gradient-to-b from-transparent via-purple-200/55 to-transparent">
                      <div className="h-[2px] w-full bg-white shadow-[0_0_10px_2px_rgba(232,121,249,0.9)]" />
                    </div>
                  </div>
                </div>

                {/* Clean Percentage Readout */}
                <p
                  className="mt-5 font-mono text-xs tracking-[0.26em] text-purple-200 uppercase tabular-nums"
                  style={{ contain: 'layout style' }}
                >
                  Scanning <span ref={progressTextRef}>0</span>%
                </p>
              </motion.div>
            )}

            {/* STAGE 2: EXACT SAME HUD STYLE IN GREEN — ONLY "Access Granted" */}
            {stage === 'granted' && (
              <motion.div
                key="stage-granted"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.005 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="relative flex w-full flex-col items-center"
              >
                <svg
                  viewBox="0 0 900 420"
                  className="pointer-events-none absolute left-1/2 top-1/2 w-[900px] max-w-[100vw] -translate-x-1/2 -translate-y-1/2"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M0 112 L195 112 L255 172" stroke="rgba(34,197,94,0.45)" strokeWidth="1.4" />
                  <path d="M0 308 L195 308 L255 248" stroke="rgba(34,197,94,0.45)" strokeWidth="1.4" />
                  <path d="M900 112 L705 112 L645 172" stroke="rgba(34,197,94,0.45)" strokeWidth="1.4" />
                  <path d="M900 308 L705 308 L645 248" stroke="rgba(34,197,94,0.45)" strokeWidth="1.4" />

                  <line x1="215" y1="36" x2="318" y2="139" stroke="rgba(134,239,172,0.6)" strokeWidth="1.6" />
                  <circle cx="215" cy="36" r="4.5" fill="rgba(74,222,128,0.9)" />

                  <line x1="685" y1="36" x2="582" y2="139" stroke="rgba(134,239,172,0.6)" strokeWidth="1.6" />
                  <circle cx="685" cy="36" r="4.5" fill="rgba(74,222,128,0.9)" />

                  <line x1="215" y1="384" x2="318" y2="281" stroke="rgba(134,239,172,0.6)" strokeWidth="1.6" />
                  <circle cx="215" cy="384" r="4.5" fill="rgba(74,222,128,0.9)" />

                  <line x1="685" y1="384" x2="582" y2="281" stroke="rgba(134,239,172,0.6)" strokeWidth="1.6" />
                  <circle cx="685" cy="384" r="4.5" fill="rgba(74,222,128,0.9)" />
                </svg>

                {/* Concentric Green HUD Circle Assembly */}
                <div className="relative flex h-72 w-72 items-center justify-center sm:h-[340px] sm:w-[340px]">
                  <div className="animate-radar-sweep backface-hidden absolute inset-0 will-change-transform">
                    <svg viewBox="0 0 360 360" className="h-full w-full" aria-hidden="true">
                      <circle
                        cx="180"
                        cy="180"
                        r="172"
                        fill="none"
                        stroke="rgba(34,197,94,0.4)"
                        strokeWidth="2"
                        strokeDasharray="90 36 45 36"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="160"
                        fill="none"
                        stroke="rgba(74,222,128,0.5)"
                        strokeWidth="3.5"
                        strokeDasharray="72 40 24 38"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="146"
                        fill="none"
                        stroke="rgba(34,197,94,0.75)"
                        strokeWidth="8"
                        strokeDasharray="16 8 10 8 24 10"
                      />
                    </svg>
                  </div>

                  <div className="animate-holo-reverse backface-hidden absolute inset-0 will-change-transform">
                    <svg viewBox="0 0 360 360" className="h-full w-full" aria-hidden="true">
                      <circle
                        cx="180"
                        cy="180"
                        r="131"
                        fill="none"
                        stroke="rgba(134,239,172,0.52)"
                        strokeWidth="9"
                        strokeDasharray="1.8 4.4"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="108"
                        fill="none"
                        stroke="rgba(187,247,208,0.55)"
                        strokeWidth="2.2"
                        strokeDasharray="1.5 5.5"
                      />
                      <circle
                        cx="180"
                        cy="180"
                        r="100"
                        fill="none"
                        stroke="rgba(134,239,172,0.48)"
                        strokeWidth="2"
                        strokeDasharray="1.5 5"
                      />
                    </svg>
                  </div>

                  {/* Intense Neon White-Green Outer Ring */}
                  <div className="absolute inset-[46px] rounded-full border-[3px] border-emerald-200/90 shadow-[0_0_22px_rgba(74,222,128,0.75)]" />

                  {/* Central Green Access Granted Orb */}
                  <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 border-emerald-200/90 bg-[radial-gradient(circle_at_50%_40%,rgba(34,197,94,0.48),rgba(4,26,16,0.94)_74%)] p-4 text-center shadow-[0_0_24px_rgba(74,222,128,0.7)] sm:h-48 sm:w-48 sm:p-5">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200/85 bg-emerald-500/25">
                      <Check className="h-5 w-5 text-emerald-50" strokeWidth={2.6} aria-hidden="true" />
                    </div>

                    <h2 className="font-display text-lg font-bold leading-tight tracking-wide text-emerald-50 sm:text-2xl">
                      Access Granted
                    </h2>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STAGE 3: EXACT SAME HUD STYLE IN PURPLE, IN A RECTANGULAR BOX — ONLY "Welcome" + "Authentication Complete" */}
            {stage === 'welcome' && (
              <motion.div
                key="stage-welcome"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.005 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="relative flex w-full items-center justify-center"
              >
                <svg
                  viewBox="0 0 900 360"
                  className="pointer-events-none absolute left-1/2 top-1/2 w-[900px] max-w-[100vw] -translate-x-1/2 -translate-y-1/2"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M0 105 L125 105 L165 145" stroke="rgba(168,85,247,0.48)" strokeWidth="1.4" />
                  <path d="M0 255 L125 255 L165 215" stroke="rgba(168,85,247,0.48)" strokeWidth="1.4" />
                  <path d="M900 105 L775 105 L735 145" stroke="rgba(168,85,247,0.48)" strokeWidth="1.4" />
                  <path d="M900 255 L775 255 L735 215" stroke="rgba(168,85,247,0.48)" strokeWidth="1.4" />

                  <line x1="150" y1="26" x2="215" y2="91" stroke="rgba(216,180,254,0.65)" strokeWidth="1.6" />
                  <circle cx="150" cy="26" r="4.5" fill="rgba(192,132,252,0.9)" />

                  <line x1="750" y1="26" x2="685" y2="91" stroke="rgba(216,180,254,0.65)" strokeWidth="1.6" />
                  <circle cx="750" cy="26" r="4.5" fill="rgba(192,132,252,0.9)" />

                  <line x1="150" y1="334" x2="215" y2="269" stroke="rgba(216,180,254,0.65)" strokeWidth="1.6" />
                  <circle cx="150" cy="334" r="4.5" fill="rgba(192,132,252,0.9)" />

                  <line x1="750" y1="334" x2="685" y2="269" stroke="rgba(216,180,254,0.65)" strokeWidth="1.6" />
                  <circle cx="750" cy="334" r="4.5" fill="rgba(192,132,252,0.9)" />
                </svg>

                {/* Futuristic Biometric-Style Purple Rectangular HUD Box */}
                <div className="relative w-full max-w-lg px-3 py-3 sm:px-4 sm:py-4">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl border border-purple-400/35"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2 rounded-xl border-[3px] border-dashed border-purple-400/50"
                  />

                  <div className="relative overflow-hidden rounded-xl border-2 border-purple-200/90 bg-[radial-gradient(ellipse_at_50%_40%,rgba(168,85,247,0.36),rgba(16,6,34,0.95)_76%)] p-1.5 shadow-[0_0_26px_rgba(192,132,252,0.65)] sm:p-2">
                    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-lg border border-dotted border-purple-200/55 px-4 py-10 text-center sm:px-12 sm:py-13">
                      <span aria-hidden="true" className="absolute left-3 top-3 h-3.5 w-3.5 border-l-2 border-t-2 border-purple-200" />
                      <span aria-hidden="true" className="absolute right-3 top-3 h-3.5 w-3.5 border-r-2 border-t-2 border-purple-200" />
                      <span aria-hidden="true" className="absolute bottom-3 left-3 h-3.5 w-3.5 border-b-2 border-l-2 border-purple-200" />
                      <span aria-hidden="true" className="absolute bottom-3 right-3 h-3.5 w-3.5 border-b-2 border-r-2 border-purple-200" />

                      <h1 className="relative max-w-full font-display text-[clamp(22px,7.8vw,56px)] font-bold leading-none tracking-[0.06em] text-white uppercase sm:tracking-wider">
                        Welcome
                      </h1>

                      <p className="relative mt-4 max-w-full font-mono text-[clamp(10px,2.8vw,14px)] tracking-[0.16em] text-purple-200 uppercase sm:tracking-[0.26em]">
                        Authentication Complete
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
