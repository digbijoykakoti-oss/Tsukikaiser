import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';

type IntroStage = 'scanning' | 'granted' | 'welcome';

interface IntroSequenceProps {
  onComplete: () => void;
}

export function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [stage, setStage] = useState<IntroStage>('scanning');
  const [scanProgress, setScanProgress] = useState(0);
  const [bootPhase, setBootPhase] = useState<'ignite' | 'calibrate' | 'scan'>('ignite');
  const [tilt, setTilt] = useState({ rx: 8, ry: -8 });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setScanProgress(100);
      setBootPhase('scan');
    }

    let progressFrame = 0;
    const startTime = performance.now();
    const scanDuration = 2900;

    const tickProgress = (now: number) => {
      const elapsed = now - startTime;
      // Ease progress so boot-up builds momentum then locks to 100%
      const linear = Math.min(1, elapsed / scanDuration);
      const eased = linear < 0.25 ? linear * 0.6 : 0.15 + ((linear - 0.25) / 0.75) * 0.85;
      const pct = Math.min(100, Math.round(eased * 100));
      setScanProgress(pct);

      if (elapsed < 650) {
        setBootPhase('ignite');
      } else if (elapsed < 1350) {
        setBootPhase('calibrate');
      } else {
        setBootPhase('scan');
      }

      if (linear < 1) {
        progressFrame = window.requestAnimationFrame(tickProgress);
      }
    };

    progressFrame = window.requestAnimationFrame(tickProgress);

    const grantedTimer = window.setTimeout(() => {
      setStage('granted');
    }, 3050);

    const welcomeTimer = window.setTimeout(() => {
      setStage('welcome');
    }, 4850);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 6950);

    return () => {
      window.cancelAnimationFrame(progressFrame);
      window.clearTimeout(grantedTimer);
      window.clearTimeout(welcomeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const rect = currentTarget.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Number((-ny * 18).toFixed(2)),
      ry: Number((nx * 20).toFixed(2)),
    });
  };

  const radius = 114;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (scanProgress / 100) * circumference;

  const statusWord =
    bootPhase === 'ignite'
      ? 'Booting Core'
      : bootPhase === 'calibrate'
        ? 'Calibrating 3D'
        : 'Scanning';

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onClick={() => {
        if (stage === 'welcome') onComplete();
      }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#030208] px-6"
      role="dialog"
      aria-label="3D futuristic scanning sequence"
    >
      {/* 3D Perspective Chamber: Grid Floor, Ceiling & Volumetric Horizon */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Ambient Colored Bloom */}
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-700 blur-3xl"
          style={{
            background:
              stage === 'granted'
                ? 'radial-gradient(circle, rgba(34,197,94,0.36) 0%, rgba(16,185,129,0.12) 45%, rgba(3,2,8,0) 75%)'
                : 'radial-gradient(circle, rgba(168,85,247,0.45) 0%, rgba(126,34,206,0.18) 45%, rgba(3,2,8,0) 75%)',
          }}
        />

        {/* Boot-up Optical Horizon Flash */}
        <motion.div
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0.42 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-1/2 top-1/2 h-[2px] w-[96vw] max-w-5xl -translate-x-1/2 -translate-y-1/2 blur-[0.8px] transition-colors duration-700"
          style={{
            background:
              stage === 'granted'
                ? 'linear-gradient(90deg, transparent, rgba(74,222,128,0.9), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(216,180,254,0.95), transparent)',
          }}
        />

        {/* 3D Perspective Wireframe Floor Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.36 }}
          transition={{ duration: 0.85, delay: 0.15 }}
          className="absolute inset-x-0 bottom-0 h-[44vh]"
          style={{
            backgroundImage:
              stage === 'granted'
                ? 'linear-gradient(to right, rgba(74,222,128,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(74,222,128,0.22) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(168,85,247,0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(168,85,247,0.24) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
            transform: 'perspective(500px) rotateX(70deg) scale(1.75)',
            transformOrigin: 'bottom center',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
          }}
        />
      </div>

      {/* 3D Interactive Stage */}
      <div className="scene-3d relative z-10 flex w-full max-w-2xl items-center justify-center">
        <AnimatePresence mode="wait">
          {/* STAGE 1: FUTURISTIC 3D BOOT-UP & GYROSCOPE SCANNING SPHERE */}
          {stage === 'scanning' && (
            <motion.div
              key="stage-scanning"
              initial={{ opacity: 0, scaleY: 0.04, scaleX: 1.35 }}
              animate={{ opacity: 1, scaleY: 1, scaleX: 1 }}
              exit={{ opacity: 0, scale: 1.12, rotateX: 14 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="preserve-3d relative flex flex-col items-center"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Multi-Axis 3D Holographic Gimbal Assembly */}
              <div className="preserve-3d relative flex h-80 w-80 items-center justify-center sm:h-[360px] sm:w-[360px]">
                {/* Deep Z-Back Calibration Halo */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="absolute inset-2 rounded-full border border-purple-500/30 bg-purple-950/20 shadow-[0_0_80px_rgba(147,51,234,0.45)]"
                  style={{ transform: 'translateZ(-52px)' }}
                />

                {/* 3D Gyroscope Ring X */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="animate-gyro-x absolute -inset-2 rounded-full border-2 border-purple-400/55 shadow-[0_0_24px_rgba(168,85,247,0.45)]"
                />

                {/* 3D Gyroscope Ring Y */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.35 }}
                  className="animate-gyro-y absolute inset-1 rounded-full border border-dashed border-fuchsia-300/50"
                />

                {/* 3D Gyroscope Ring Z */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.45 }}
                  className="animate-gyro-z absolute inset-5 rounded-full border border-purple-300/40"
                />

                {/* Main Neon Purple Progress Ring */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="absolute inset-7 rounded-full border-[3px] border-purple-400/80 shadow-[0_0_45px_rgba(168,85,247,0.9),0_0_100px_rgba(147,51,234,0.55),inset_0_0_32px_rgba(168,85,247,0.55)]"
                  style={{ transform: 'translateZ(10px)' }}
                />

                {/* SVG High-Precision Progress Arc & Graduated Ticks */}
                <svg
                  viewBox="0 0 260 260"
                  className="absolute inset-0 h-full w-full drop-shadow-[0_0_18px_rgba(216,180,254,0.95)]"
                  style={{ transform: 'translateZ(26px) rotate(-90deg)' }}
                  aria-hidden="true"
                >
                  <circle
                    cx="130"
                    cy="130"
                    r="122"
                    fill="none"
                    stroke="rgba(192,132,252,0.28)"
                    strokeWidth="2"
                    strokeDasharray="2 10"
                  />
                  <circle
                    cx="130"
                    cy="130"
                    r="114"
                    fill="none"
                    stroke="rgba(168,85,247,0.18)"
                    strokeWidth="3"
                  />
                  <circle
                    cx="130"
                    cy="130"
                    r="92"
                    fill="none"
                    stroke="rgba(216,180,254,0.22)"
                    strokeWidth="1"
                    strokeDasharray="5 7"
                  />
                  <circle
                    cx="130"
                    cy="130"
                    r={radius}
                    fill="none"
                    stroke="url(#purpleBootGrad)"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                  <defs>
                    <linearGradient id="purpleBootGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#9333ea" />
                      <stop offset="55%" stopColor="#e879f9" />
                      <stop offset="100%" stopColor="#ffffff" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Volumetric Inner 3D Core Chamber */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.35 }}
                  className="relative flex h-48 w-48 flex-col items-center justify-center overflow-hidden rounded-full border border-purple-200/55 bg-[#080314]/92 shadow-[inset_0_0_46px_rgba(147,51,234,0.55),0_0_40px_rgba(168,85,247,0.45)] sm:h-52 sm:w-52"
                  style={{ transform: 'translateZ(42px)' }}
                >
                  {/* Conic Rotating Radar Sweep */}
                  <div
                    aria-hidden="true"
                    className="animate-radar-sweep pointer-events-none absolute inset-0 rounded-full opacity-55"
                    style={{
                      background:
                        'conic-gradient(from 0deg, rgba(192,132,252,0.55) 0deg, rgba(168,85,247,0.12) 48deg, transparent 90deg)',
                    }}
                  />

                  {/* Holographic Wireframe Reticle */}
                  <svg
                    viewBox="0 0 120 120"
                    className="pointer-events-none absolute h-36 w-36 text-purple-300/30"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="60" cy="60" r="48" stroke="currentColor" strokeWidth="1" />
                    <polygon
                      points="60,12 102,36 102,84 60,108 18,84 18,36"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    <line x1="60" y1="6" x2="60" y2="114" stroke="currentColor" strokeWidth="0.8" />
                    <line x1="6" y1="60" x2="114" y2="60" stroke="currentColor" strokeWidth="0.8" />
                  </svg>

                  {/* Active Laser Scan Plane */}
                  <div className="animate-scan-beam pointer-events-none absolute inset-x-0 h-12 bg-gradient-to-b from-transparent via-purple-400/55 to-transparent">
                    <div className="h-[2.5px] w-full bg-purple-50 shadow-[0_0_18px_5px_rgba(216,180,254,0.95)]" />
                  </div>

                  <span className="relative font-display text-5xl font-bold tracking-tight text-white tabular-nums drop-shadow-[0_0_24px_rgba(216,180,254,0.95)]">
                    {scanProgress}
                    <span className="ml-0.5 text-2xl text-purple-200">%</span>
                  </span>

                  <span className="relative mt-2 font-mono text-[11px] tracking-[0.26em] text-purple-200 uppercase drop-shadow-[0_0_10px_rgba(192,132,252,0.8)]">
                    {statusWord}
                  </span>
                </motion.div>
              </div>

              {/* Realistic Floor Neon Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none mt-4 h-14 w-68 rounded-full bg-purple-500/35 blur-xl"
                style={{ transform: 'rotateX(76deg) translateZ(-24px)' }}
              />
            </motion.div>
          )}

          {/* STAGE 2: FUTURISTIC 3D GREEN CIRCLE — ONLY "Access Granted" */}
          {stage === 'granted' && (
            <motion.div
              key="stage-granted"
              initial={{ opacity: 0, scale: 0.72, rotateY: -22 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 1.12, rotateX: -12 }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="preserve-3d flex flex-col items-center"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div className="preserve-3d relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
                <div
                  className="absolute inset-2 rounded-full border-2 border-emerald-600/55 bg-emerald-950/50 shadow-[0_24px_75px_rgba(16,185,129,0.65)]"
                  style={{ transform: 'translateZ(-36px)' }}
                />
                <div
                  className="absolute inset-4 rounded-full border-2 border-emerald-400/75 shadow-[0_0_55px_rgba(34,197,94,0.75)]"
                  style={{ transform: 'translateZ(-14px)' }}
                />
                <div className="animate-spin-3d absolute -inset-3 rounded-full border border-emerald-300/45" />

                <div
                  className="relative flex h-60 w-60 flex-col items-center justify-center rounded-full border-2 border-emerald-300/85 bg-gradient-to-br from-emerald-600/40 via-[#041a10]/95 to-emerald-950/95 p-6 text-center shadow-[inset_0_2px_24px_rgba(167,243,208,0.4),inset_0_-18px_36px_rgba(6,78,59,0.75),0_0_75px_rgba(34,197,94,0.7)] sm:h-64 sm:w-64"
                  style={{ transform: 'translateZ(28px)' }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-8 top-3 h-12 rounded-full bg-gradient-to-b from-emerald-200/35 to-transparent blur-sm"
                  />

                  <div
                    className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-500/25 shadow-[0_0_28px_rgba(74,222,128,0.9)]"
                    style={{ transform: 'translateZ(22px)' }}
                  >
                    <Check className="h-6 w-6 text-emerald-100" strokeWidth={2.6} aria-hidden="true" />
                  </div>

                  <h2
                    className="font-display text-2xl font-bold tracking-wide text-emerald-50 drop-shadow-[0_0_22px_rgba(74,222,128,0.95)] sm:text-[28px]"
                    style={{ transform: 'translateZ(26px)' }}
                  >
                    Access Granted
                  </h2>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none mt-4 h-12 w-60 rounded-full bg-emerald-500/30 blur-xl"
                style={{ transform: 'rotateX(76deg) translateZ(-20px)' }}
              />
            </motion.div>
          )}

          {/* STAGE 3: FUTURISTIC 3D PURPLE RECTANGULAR BOX — ONLY "Welcome" + "Authentication Complete" */}
          {stage === 'welcome' && (
            <motion.div
              key="stage-welcome"
              initial={{ opacity: 0, scale: 0.85, rotateX: 20 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 1.06, y: -12 }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="preserve-3d flex w-full max-w-lg flex-col items-center"
              style={{
                transform: `rotateX(${tilt.rx * 0.8}deg) rotateY(${tilt.ry * 0.8}deg)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div className="preserve-3d relative w-full">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl border border-purple-600/60 bg-purple-950/75 shadow-[0_32px_90px_rgba(147,51,234,0.65)]"
                  style={{
                    transform: 'translateZ(-36px) translateY(12px)',
                    clipPath:
                      'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
                  }}
                />

                <div
                  aria-hidden="true"
                  className="absolute -inset-[2px] bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 opacity-85 blur-[1px]"
                  style={{
                    transform: 'translateZ(-8px)',
                    clipPath:
                      'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
                  }}
                />

                <div
                  className="relative overflow-hidden bg-gradient-to-br from-[#1b0b38]/96 via-[#0c051a]/98 to-[#190933]/96 px-10 py-14 text-center shadow-[inset_0_0_45px_rgba(168,85,247,0.45),0_0_75px_rgba(147,51,234,0.55)] sm:px-14 sm:py-16"
                  style={{
                    transform: 'translateZ(26px)',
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
                    className="pointer-events-none absolute inset-x-12 top-0 h-[2px] bg-gradient-to-r from-transparent via-purple-200 to-transparent shadow-[0_0_16px_rgba(233,213,255,0.9)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-12 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-purple-300 to-transparent shadow-[0_0_16px_rgba(192,132,252,0.85)]"
                  />

                  <h1
                    className="relative font-display text-5xl font-bold tracking-wider text-white uppercase drop-shadow-[0_0_28px_rgba(192,132,252,0.95)] sm:text-6xl"
                    style={{ transform: 'translateZ(30px)' }}
                  >
                    Welcome
                  </h1>

                  <p
                    className="relative mt-4 font-mono text-xs tracking-[0.26em] text-purple-200 uppercase drop-shadow-[0_0_12px_rgba(168,85,247,0.8)] sm:text-sm"
                    style={{ transform: 'translateZ(20px)' }}
                  >
                    Authentication Complete
                  </p>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none mt-6 h-12 w-72 rounded-full bg-purple-500/30 blur-xl"
                style={{ transform: 'rotateX(76deg) translateZ(-20px)' }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
