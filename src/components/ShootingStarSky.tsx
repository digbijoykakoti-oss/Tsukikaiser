import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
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

const STAR_COLORS = ['#f4f4f8', '#f4f4f8', '#ddd6fe', '#c084fc'];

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
    let dpr = isLowPowerDevice ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const stars: Star[] = [];
    const shootingStars: ShootingStar[] = [];

    const createStars = () => {
      stars.length = 0;
      const maxStars = isLowPowerDevice ? 55 : 110;
      const count = Math.min(maxStars, Math.max(36, Math.floor((width * height) / 16000)));
      for (let i = 0; i < count; i++) {
        const r = Math.random() * 1.35 + 0.4;
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: r * 1.65,
          baseAlpha: Math.random() * 0.6 + 0.25,
          twinkleSpeed: Math.random() * 1.2 + 0.5,
          twinklePhase: Math.random() * Math.PI * 2,
          color: STAR_COLORS[i % STAR_COLORS.length],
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

    let lastTime = performance.now();
    const frameInterval = isLowPowerDevice ? 1000 / 32 : 1000 / 60;
    const maxConcurrentMeteors = isLowPowerDevice ? 3 : 5;

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.globalAlpha = s.baseAlpha;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
      ctx.globalAlpha = 1;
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
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const elapsed = now - lastTime;
      if (elapsed < frameInterval) return;

      // Clamp delta to prevent teleporting after tab switches
      const dtScale = Math.min(2.5, elapsed / 16.667);
      lastTime = now;

      const timeSec = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.58 + 0.42 * Math.sin(timeSec * s.twinkleSpeed + s.twinklePhase);
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }

      ctx.globalAlpha = 1;

      const spawnProbability = intensity === 'vivid' ? (isLowPowerDevice ? 0.025 : 0.032) : 0.015;
      if (shootingStars.length < maxConcurrentMeteors && Math.random() < spawnProbability) {
        spawnShootingStar();
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i];
        star.x += star.vx * dtScale;
        star.y += star.vy * dtScale;
        star.life += dtScale;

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
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.3, '#d8b4fe');
          grad.addColorStop(1, 'rgba(139,92,246,0)');
        } else {
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.28, '#a855f7');
          grad.addColorStop(1, 'rgba(88,28,135,0)');
        }

        ctx.globalAlpha = fade;
        ctx.strokeStyle = grad;
        ctx.lineWidth = star.width * 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.globalAlpha = 0.35 * fade;
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(star.x - 4, star.y - 4, 8, 8);

        ctx.globalAlpha = 0.95 * fade;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(star.x - 1.5, star.y - 1.5, 3, 3);

        if (star.life >= star.maxLife || star.x > width + 200 || star.y > height + 200) {
          shootingStars.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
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
