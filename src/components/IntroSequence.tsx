import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Volume2, VolumeX } from 'lucide-react';
import { introAudio } from '../utils/holoSound';

type IntroStage = 'scanning' | 'granted' | 'welcome';

interface IntroSequenceProps {
  onComplete: () => void;
}

const RING_RADIUS = 114;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [stage, setStage] = useState<IntroStage>('scanning');
  const [muted, setMuted] = useState(() => introAudio.isMuted());

  const stageRef = useRef<IntroStage>('scanning');
  const onCompleteRef = useRef(onComplete);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);
  const progressCircleRef = useRef<SVGCircleElement | null>(null);
  const tiltContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  // Preload voices and unlock audio/speech on first user interaction
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    const handleUnlock = () => {
      const wasSuspended = introAudio.isSuspended();
      const running = introAudio.unlock();
      if (stageRef.current === 'welcome') {
        introAudio.speakAuthenticationComplete();
      } else if (running && wasSuspended) {
        if (stageRef.current === 'scanning') {
          introAudio.playScanEffect(2.2);
        } else if (stageRef.current === 'granted') {
          introAudio.playAccessGranted();
        }
      }
    };

    window.addEventListener('pointerdown', handleUnlock, { once: true, passive: true });
    window.addEventListener('keydown', handleUnlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      if (progressTextRef.current) progressTextRef.current.textContent = '100';
      if (progressCircleRef.current) progressCircleRef.current.style.strokeDashoffset = '0';
    }

    introAudio.playScanEffect(2.9);

    let progressFrame = 0;
    const startTime = performance.now();
    const scanDuration = 2900;

    // Update DOM directly via refs for zero React re-renders during scan
    const tickProgress = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / scanDuration);
      const eased = 1 - Math.pow(1 - linear, 1.35);
      const pct = Math.min(100, Math.round(eased * 100));

      if (progressTextRef.current) {
        progressTextRef.current.textContent = String(pct);
      }
      if (progressCircleRef.current) {
        const offset = RING_CIRCUMFERENCE - eased * RING_CIRCUMFERENCE;
        progressCircleRef.current.style.strokeDashoffset = `${offset}`;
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
      introAudio.playAccessGranted();
    }, 3050);

    const welcomeTimer = window.setTimeout(() => {
      setStage('welcome');
      introAudio.speakAuthenticationComplete();
    }, 4850);

    const completeTimer = window.setTimeout(() => {
      introAudio.stopAll();
      onCompleteRef.current();
    }, 7350);

    return () => {
      window.cancelAnimationFrame(progressFrame);
      window.clearTimeout(grantedTimer);
      window.clearTimeout(welcomeTimer);
      window.clearTimeout(completeTimer);
      introAudio.stopAll();
    };
  }, []);

  // Zero-re-render 3D pointer tilt on hover-capable devices only
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !tiltContainerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    const rx = (-ny * 14).toFixed(2);
    const ry = (nx * 16).toFixed(2);
    tiltContainerRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !muted;
    setMuted(nextMuted);
    introAudio.setMuted(nextMuted);
    if (!nextMuted) {
      introAudio.unlock();
      if (stage === 'scanning') introAudio.playScanEffect(1.8);
      else if (stage === 'granted') introAudio.playAccessGranted();
      else introAudio.speakAuthenticationComplete();
    }
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onClick={() => {
        if (stage === 'welcome') {
          introAudio.stopAll();
          onCompleteRef.current();
        }
      }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#030208] px-6"
      role="dialog"
      aria-label="3D holographic scanning sequence"
    >
      {/* Top-Right Minimal Icon-Only Sound Toggle */}
      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        className="absolute right-5 top-5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-purple-400/30 bg-purple-950/50 text-purple-200 transition-colors hover:border-purple-300/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      {/* Lightweight GPU-Friendly 3D Chamber Backdrop (no heavy blur-3xl) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              stage === 'granted'
                ? 'radial-gradient(circle 340px at 50% 48%, rgba(34,197,94,0.28) 0%, rgba(16,185,129,0.08) 45%, rgba(3,2,8,0) 78%)'
                : 'radial-gradient(circle 340px at 50% 48%, rgba(168,85,247,0.34) 0%, rgba(126,34,206,0.12) 45%, rgba(3,2,8,0) 78%)',
          }}
        />

        {/* Optical Horizon Streak */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0.85 }}
          animate={{ scaleX: 1, opacity: 0.42 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-1/2 top-1/2 h-[2px] w-[92vw] max-w-5xl -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              stage === 'granted'
                ? 'linear-gradient(90deg, transparent, rgba(74,222,128,0.85), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(216,180,254,0.9), transparent)',
          }}
        />

        {/* 3D Perspective Wireframe Floor Grid */}
        <div
          className="absolute inset-x-0 bottom-0 h-[42vh] opacity-35"
          style={{
            backgroundImage:
              stage === 'granted'
                ? 'linear-gradient(to right, rgba(74,222,128,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(74,222,128,0.22) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(168,85,247,0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(168,85,247,0.24) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            transform: 'perspective(500px) rotateX(70deg) scale(1.7)',
            transformOrigin: 'bottom center',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
          }}
        />
      </div>

      {/* 3D Interactive Hologram Stage */}
      <div className="scene-3d relative z-10 flex w-full max-w-2xl items-center justify-center">
        <div
          ref={tiltContainerRef}
          className="preserve-3d flex w-full items-center justify-center"
          style={{
            transform: 'rotateX(6deg) rotateY(-6deg)',
            transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <AnimatePresence mode="wait">
            {/* STAGE 1: SPINNING 3D HOLOGRAM PROJECTION SCANNER */}
            {stage === 'scanning' && (
              <motion.div
                key="stage-scanning"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="preserve-3d relative flex flex-col items-center will-change-transform"
              >
                {/* Volumetric Projection Cone (no CSS blur filter) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 h-60 w-76 opacity-50"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(192,132,252,0.45) 0%, rgba(147,51,234,0.14) 55%, transparent 100%)',
                    clipPath: 'polygon(36% 100%, 64% 100%, 96% 0%, 4% 0%)',
                    transform: 'translateZ(-36px)',
                  }}
                />

                {/* Multi-Axis Spinning 3D Holographic Sphere */}
                <div className="preserve-3d relative flex h-72 w-72 items-center justify-center sm:h-[340px] sm:w-[340px]">
                  {/* Fast Spinning 3D Hologram Ring 1 */}
                  <div className="animate-holo-1 will-change-transform absolute -inset-2 rounded-full border-2 border-purple-300/75 shadow-[0_0_20px_rgba(192,132,252,0.55)]" />

                  {/* Fast Spinning 3D Hologram Ring 2 */}
                  <div className="animate-holo-2 will-change-transform absolute inset-1 rounded-full border-2 border-dashed border-fuchsia-300/70" />

                  {/* Fast Spinning 3D Hologram Ring 3 */}
                  <div className="animate-holo-3 will-change-transform absolute inset-4 rounded-full border border-purple-200/55" />

                  {/* Outer Segmented Rotating HUD Ring */}
                  <svg
                    viewBox="0 0 260 260"
                    className="animate-holo-flat will-change-transform absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <circle
                      cx="130"
                      cy="130"
                      r="124"
                      fill="none"
                      stroke="rgba(216,180,254,0.48)"
                      strokeWidth="2.5"
                      strokeDasharray="18 12 4 12"
                    />
                    <circle
                      cx="130"
                      cy="130"
                      r="102"
                      fill="none"
                      stroke="rgba(168,85,247,0.4)"
                      strokeWidth="1.5"
                      strokeDasharray="3 8"
                    />
                  </svg>

                  {/* Main Neon Purple Progress Ring (updated directly via ref) */}
                  <svg
                    viewBox="0 0 260 260"
                    className="absolute inset-0 h-full w-full"
                    style={{ transform: 'translateZ(26px) rotate(-90deg)' }}
                    aria-hidden="true"
                  >
                    <circle
                      cx="130"
                      cy="130"
                      r="114"
                      fill="none"
                      stroke="rgba(168,85,247,0.22)"
                      strokeWidth="3"
                    />
                    <circle
                      ref={progressCircleRef}
                      cx="130"
                      cy="130"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="url(#purpleHoloGrad)"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={RING_CIRCUMFERENCE}
                    />
                    <defs>
                      <linearGradient id="purpleHoloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#9333ea" />
                        <stop offset="55%" stopColor="#e879f9" />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Central Translucent 3D Hologram Core */}
                  <div
                    className="relative flex h-44 w-44 flex-col items-center justify-center overflow-hidden rounded-full border border-purple-200/65 bg-[#0c051c]/88 shadow-[inset_0_0_32px_rgba(168,85,247,0.5),0_0_28px_rgba(192,132,252,0.45)] sm:h-48 sm:w-48"
                    style={{ transform: 'translateZ(42px)' }}
                  >
                    {/* Hologram Scanline Texture */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-25"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(0deg, rgba(216,180,254,0.22) 0px, rgba(216,180,254,0.22) 1px, transparent 1px, transparent 4px)',
                      }}
                    />

                    {/* Smooth Conic Radar Sweep */}
                    <div
                      aria-hidden="true"
                      className="animate-radar-sweep will-change-transform pointer-events-none absolute inset-0 rounded-full opacity-55"
                      style={{
                        background:
                          'conic-gradient(from 0deg, rgba(232,121,249,0.5) 0deg, rgba(168,85,247,0.12) 52deg, transparent 96deg)',
                      }}
                    />

                    {/* Volumetric Laser Scan Plane */}
                    <div className="animate-scan-beam will-change-transform pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-purple-300/55 to-transparent">
                      <div className="h-[2px] w-full bg-white shadow-[0_0_12px_2px_rgba(232,121,249,0.85)]" />
                    </div>

                    <span className="relative font-display text-5xl font-bold tracking-tight text-white tabular-nums">
                      <span ref={progressTextRef}>0</span>
                      <span className="ml-0.5 text-2xl text-purple-200">%</span>
                    </span>

                    <span className="relative mt-2 font-mono text-[11px] tracking-[0.26em] text-purple-100 uppercase">
                      Scanning
                    </span>
                  </div>
                </div>

                {/* 3D Hologram Projector Emitter Base Disc */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none mt-2 flex items-center justify-center"
                  style={{ transform: 'rotateX(75deg) translateZ(-20px)' }}
                >
                  <div className="h-24 w-52 rounded-full border-2 border-purple-400/70 bg-purple-600/25 shadow-[0_0_28px_rgba(168,85,247,0.55)]" />
                </div>
              </motion.div>
            )}

            {/* STAGE 2: FUTURISTIC 3D GREEN CIRCLE — ONLY "Access Granted" */}
            {stage === 'granted' && (
              <motion.div
                key="stage-granted"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="preserve-3d flex flex-col items-center will-change-transform"
              >
                <div className="preserve-3d relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
                  <div
                    className="absolute inset-2 rounded-full border-2 border-emerald-600/55 bg-emerald-950/50 shadow-[0_18px_45px_rgba(16,185,129,0.45)]"
                    style={{ transform: 'translateZ(-32px)' }}
                  />
                  <div
                    className="absolute inset-4 rounded-full border-2 border-emerald-400/75 shadow-[0_0_30px_rgba(34,197,94,0.55)]"
                    style={{ transform: 'translateZ(-12px)' }}
                  />
                  <div className="animate-spin-3d will-change-transform absolute -inset-3 rounded-full border border-emerald-300/45" />

                  <div
                    className="relative flex h-60 w-60 flex-col items-center justify-center rounded-full border-2 border-emerald-300/85 bg-gradient-to-br from-emerald-600/40 via-[#041a10]/95 to-emerald-950/95 p-6 text-center shadow-[inset_0_2px_20px_rgba(167,243,208,0.35),0_0_40px_rgba(34,197,94,0.55)] sm:h-64 sm:w-64"
                    style={{ transform: 'translateZ(26px)' }}
                  >
                    <div
                      className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-500/25 shadow-[0_0_18px_rgba(74,222,128,0.7)]"
                      style={{ transform: 'translateZ(18px)' }}
                    >
                      <Check className="h-6 w-6 text-emerald-100" strokeWidth={2.6} aria-hidden="true" />
                    </div>

                    <h2
                      className="font-display text-2xl font-bold tracking-wide text-emerald-50 sm:text-[28px]"
                      style={{ transform: 'translateZ(22px)' }}
                    >
                      Access Granted
                    </h2>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none mt-4 h-10 w-52 rounded-full opacity-55"
                  style={{
                    background: 'radial-gradient(ellipse, rgba(34,197,94,0.5) 0%, transparent 72%)',
                    transform: 'rotateX(76deg) translateZ(-20px)',
                  }}
                />
              </motion.div>
            )}

            {/* STAGE 3: FUTURISTIC 3D PURPLE RECTANGULAR BOX — ONLY "Welcome" + "Authentication Complete" */}
            {stage === 'welcome' && (
              <motion.div
                key="stage-welcome"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="preserve-3d flex w-full max-w-lg flex-col items-center will-change-transform"
              >
                <div className="preserve-3d relative w-full">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl border border-purple-600/60 bg-purple-950/75 shadow-[0_24px_55px_rgba(147,51,234,0.45)]"
                    style={{
                      transform: 'translateZ(-32px) translateY(10px)',
                      clipPath:
                        'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
                    }}
                  />

                  <div
                    aria-hidden="true"
                    className="absolute -inset-[2px] bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 opacity-85"
                    style={{
                      transform: 'translateZ(-8px)',
                      clipPath:
                        'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
                    }}
                  />

                  <div
                    className="relative overflow-hidden bg-gradient-to-br from-[#1b0b38]/96 via-[#0c051a]/98 to-[#190933]/96 px-10 py-14 text-center shadow-[inset_0_0_34px_rgba(168,85,247,0.4),0_0_45px_rgba(147,51,234,0.45)] sm:px-14 sm:py-16"
                    style={{
                      transform: 'translateZ(24px)',
                      clipPath:
                        'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(0deg, rgba(192,132,252,0.18) 0px, rgba(192,132,252,0.18) 1px, transparent 1px, transparent 5px)',
                      }}
                    />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-12 top-0 h-[2px] bg-gradient-to-r from-transparent via-purple-200 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-12 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-purple-300 to-transparent"
                    />

                    <h1
                      className="relative font-display text-5xl font-bold tracking-wider text-white uppercase sm:text-6xl"
                      style={{ transform: 'translateZ(26px)' }}
                    >
                      Welcome
                    </h1>

                    <p
                      className="relative mt-4 font-mono text-xs tracking-[0.26em] text-purple-200 uppercase sm:text-sm"
                      style={{ transform: 'translateZ(18px)' }}
                    >
                      Authentication Complete
                    </p>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none mt-6 h-10 w-64 rounded-full opacity-55"
                  style={{
                    background: 'radial-gradient(ellipse, rgba(168,85,247,0.5) 0%, transparent 72%)',
                    transform: 'rotateX(76deg) translateZ(-20px)',
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
