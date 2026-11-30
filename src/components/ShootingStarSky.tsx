import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  colorPrefix: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  width: number;
  isWhite: boolean;
}

interface ShootingStarSkyProps {
  interactive?: boolean;
  paused?: boolean;
  intensity?: 'calm' | 'vivid';
}

export function ShootingStarSky({
  interactive = true,
  paused = false,
  intensity = 'vivid',
}: ShootingStarSkyProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (paused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLowPowerDevice =
      window.innerWidth < 768 ||
      (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4);

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    // Cap DPR to 1 on low-power/mobile devices and 1.5 max on desktop for smooth 60fps
    let dpr = isLowPowerDevice ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const stars: Star[] = [];
    const shootingStars: ShootingStar[] = [];

    const createStars = () => {
      stars.length = 0;
      const maxStars = isLowPowerDevice ? 65 : 130;
      const count = Math.min(maxStars, Math.max(40, Math.floor((width * height) / 14000)));
      const prefixes = [
        'rgba(244,244,248,',
        'rgba(244,244,248,',
        'rgba(221,214,254,',
        'rgba(192,132,252,',
      ];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.35 + 0.4,
          baseAlpha: Math.random() * 0.6 + 0.25,
          twinkleSpeed: Math.random() * 0.02 + 0.008,
          twinklePhase: Math.random() * Math.PI * 2,
          colorPrefix: prefixes[i % prefixes.length],
        });
      }
    };

    const spawnShootingStar = (originX?: number, originY?: number) => {
      const fromClick = typeof originX === 'number' && typeof originY === 'number';
      const startX = fromClick ? originX : Math.random() * width * 1.1 - width * 0.05;
      const startY = fromClick ? originY : Math.random() * height * 0.45 - 30;
      const angle = Math.PI * (0.2 + Math.random() * 0.08);
      const speed = (intensity === 'vivid' ? 11 : 8) + Math.random() * 7;

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 110 + Math.random() * 110,
        life: 0,
        maxLife: 46 + Math.random() * 26,
        width: 1.5 + Math.random() * 0.9,
        isWhite: Math.random() > 0.6,
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr =
        width < 768 ||
        (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4)
          ? 1
          : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    };

    resize();

    if (!prefersReducedMotion) {
      spawnShootingStar(width * 0.25, height * 0.14);
      if (!isLowPowerDevice) {
        spawnShootingStar(width * 0.68, height * 0.08);
      }
    }

    const handleCanvasClick = (e: MouseEvent) => {
      if (!interactive || prefersReducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, textarea, select, [role="dialog"]')) {
        return;
      }
      if (shootingStars.length < 6) {
        spawnShootingStar(e.clientX, e.clientY);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    if (interactive) {
      window.addEventListener('click', handleCanvasClick, { passive: true });
    }

    let frame = 0;
    let lastTime = performance.now();
    // Target ~30fps on low-power mobile devices to keep CPU cool and UI super responsive
    const frameInterval = isLowPowerDevice ? 1000 / 36 : 1000 / 60;
    const maxConcurrentMeteors = isLowPowerDevice ? 3 : 5;

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.fillStyle = `${s.colorPrefix}${s.baseAlpha.toFixed(2)})`;
        ctx.fillRect(s.x, s.y, s.radius * 1.6, s.radius * 1.6);
      }
    };

    if (prefersReducedMotion) {
      drawStaticFrame();
      return () => {
        window.removeEventListener('resize', resize);
        if (interactive) {
          window.removeEventListener('click', handleCanvasClick);
        }
      };
    }

    const render = (now: number) => {
      animationFrameId = window.requestAnimationFrame(render);
      if (document.hidden) return;

      const delta = now - lastTime;
      if (delta < frameInterval) return;
      lastTime = now - (delta % frameInterval);

      frame++;
      ctx.clearRect(0, 0, width, height);

      // Draw stars cleanly without expensive arc tessellation on tiny dots
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.58 + 0.42 * Math.sin(frame * s.twinkleSpeed + s.twinklePhase);
        const alpha = (s.baseAlpha * twinkle).toFixed(2);
        ctx.fillStyle = `${s.colorPrefix}${alpha})`;
        const size = s.radius * 1.7;
        ctx.fillRect(s.x, s.y, size, size);
      }

      const spawnProbability = intensity === 'vivid' ? (isLowPowerDevice ? 0.025 : 0.032) : 0.015;
      if (shootingStars.length < maxConcurrentMeteors && Math.random() < spawnProbability) {
        spawnShootingStar();
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i];
        const stepScale = isLowPowerDevice ? 1.45 : 1;
        star.x += star.vx * stepScale;
        star.y += star.vy * stepScale;
        star.life += stepScale;

        const progress = star.life / star.maxLife;
        const fade =
          progress < 0.15
            ? progress / 0.15
            : progress > 0.65
              ? Math.max(0, (1 - progress) / 0.35)
              : 1;

        const speedMag = Math.hypot(star.vx, star.vy) || 1;
        const tailX = star.x - (star.vx / speedMag) * star.length;
        const tailY = star.y - (star.vy / speedMag) * star.length;

        const grad = ctx.createLinearGradient(star.x, star.y, tailX, tailY);
        if (star.isWhite) {
          grad.addColorStop(0, `rgba(255,255,255,${(0.92 * fade).toFixed(2)})`);
          grad.addColorStop(0.3, `rgba(216,180,254,${(0.65 * fade).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(139,92,246,0)');
        } else {
          grad.addColorStop(0, `rgba(255,255,255,${(0.92 * fade).toFixed(2)})`);
          grad.addColorStop(0.28, `rgba(168,85,247,${(0.78 * fade).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(88,28,135,0)');
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = star.width * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Fast soft star head without per-frame radial gradient allocation
        ctx.fillStyle = `rgba(192,132,252,${(0.35 * fade).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255,255,255,${(0.95 * fade).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, 2, 0, Math.PI * 2);
        ctx.fill();

        if (star.life >= star.maxLife || star.x > width + 200 || star.y > height + 200) {
          shootingStars.splice(i, 1);
        }
      }
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      if (interactive) {
        window.removeEventListener('click', handleCanvasClick);
      }
    };
  }, [interactive, paused, intensity]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040308]">
      {/* Static GPU-cached cosmic violet nebula glow (zero per-frame canvas gradient cost) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 74% 18%, rgba(139,92,246,0.12) 0%, rgba(88,28,135,0.04) 55%, transparent 100%), radial-gradient(ellipse 50% 45% at 18% 82%, rgba(109,40,217,0.10) 0%, transparent 75%)',
        }}
      />
      <canvas ref={canvasRef} className="relative h-full w-full" />
    </div>
  );
}
