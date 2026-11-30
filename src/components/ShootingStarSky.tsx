import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  depth: number;
  hue: 'white' | 'violet' | 'lavender';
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
  hue: 'violet' | 'white' | 'amethyst';
  sparks: Array<{ x: number; y: number; vx: number; vy: number; alpha: number; size: number }>;
}

interface ShootingStarSkyProps {
  interactive?: boolean;
  intensity?: 'calm' | 'vivid';
}

export function ShootingStarSky({ interactive = true, intensity = 'vivid' }: ShootingStarSkyProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars: Star[] = [];
    const shootingStars: ShootingStar[] = [];

    const createStars = () => {
      stars.length = 0;
      const count = Math.min(260, Math.max(110, Math.floor((width * height) / 7200)));
      const hues: Star['hue'][] = ['white', 'white', 'white', 'lavender', 'violet'];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.45 + 0.35,
          alpha: Math.random() * 0.65 + 0.2,
          twinkleSpeed: Math.random() * 0.022 + 0.006,
          twinklePhase: Math.random() * Math.PI * 2,
          depth: Math.random() * 0.85 + 0.15,
          hue: hues[Math.floor(Math.random() * hues.length)],
        });
      }
    };

    const spawnShootingStar = (originX?: number, originY?: number) => {
      const fromClick = typeof originX === 'number' && typeof originY === 'number';
      const startX = fromClick ? originX : Math.random() * width * 1.15 - width * 0.05;
      const startY = fromClick ? originY : Math.random() * height * 0.48 - 40;
      const angle = Math.PI * (0.19 + Math.random() * 0.09); // diagonal top-left to bottom-right
      const speed = (intensity === 'vivid' ? 12 : 9) + Math.random() * 9;
      const hues: ShootingStar['hue'][] = ['violet', 'amethyst', 'white'];

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 130 + Math.random() * 140,
        life: 0,
        maxLife: 48 + Math.random() * 34,
        width: 1.6 + Math.random() * 1.2,
        hue: hues[Math.floor(Math.random() * hues.length)],
        sparks: [],
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    };

    resize();

    // Seed initial shooting stars so the night sky feels alive immediately
    if (!prefersReducedMotion) {
      spawnShootingStar(width * 0.25, height * 0.14);
      spawnShootingStar(width * 0.68, height * 0.08);
    }

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX = e.clientX / Math.max(1, width);
      pointerRef.current.targetY = e.clientY / Math.max(1, height);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (!interactive || prefersReducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, textarea, select, [role="dialog"]')) {
        return;
      }
      spawnShootingStar(e.clientX, e.clientY);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    if (interactive) {
      window.addEventListener('click', handleCanvasClick);
    }

    let frame = 0;

    const render = () => {
      frame++;
      // Smooth pointer parallax
      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.05;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.05;

      const offsetX = (pointerRef.current.x - 0.5) * 26;
      const offsetY = (pointerRef.current.y - 0.5) * 18;

      // Clear deep cosmic sky
      ctx.fillStyle = '#050409';
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric violet cosmic glow
      const nebulaTop = ctx.createRadialGradient(
        width * 0.72 - offsetX * 0.4,
        height * 0.18 - offsetY * 0.4,
        10,
        width * 0.72,
        height * 0.18,
        Math.max(width, height) * 0.55
      );
      nebulaTop.addColorStop(0, 'rgba(139, 92, 246, 0.13)');
      nebulaTop.addColorStop(0.45, 'rgba(88, 28, 135, 0.06)');
      nebulaTop.addColorStop(1, 'rgba(5, 4, 9, 0)');
      ctx.fillStyle = nebulaTop;
      ctx.fillRect(0, 0, width, height);

      const nebulaBottom = ctx.createRadialGradient(
        width * 0.18 + offsetX * 0.3,
        height * 0.82 + offsetY * 0.3,
        10,
        width * 0.18,
        height * 0.82,
        Math.max(width, height) * 0.48
      );
      nebulaBottom.addColorStop(0, 'rgba(109, 40, 217, 0.10)');
      nebulaBottom.addColorStop(1, 'rgba(5, 4, 9, 0)');
      ctx.fillStyle = nebulaBottom;
      ctx.fillRect(0, 0, width, height);

      // Draw background stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = prefersReducedMotion
          ? 0.75
          : 0.55 + 0.45 * Math.sin(frame * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.min(1, s.alpha * twinkle);
        const sx = (s.x - offsetX * s.depth + width) % width;
        const sy = (s.y - offsetY * s.depth + height) % height;

        if (s.hue === 'violet') {
          ctx.fillStyle = `rgba(192, 132, 252, ${alpha})`;
        } else if (s.hue === 'lavender') {
          ctx.fillStyle = `rgba(221, 214, 254, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(244, 244, 248, ${alpha})`;
        }

        ctx.beginPath();
        ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        // Spawn new shooting stars organically
        const spawnProbability = intensity === 'vivid' ? 0.032 : 0.016;
        if (shootingStars.length < 7 && Math.random() < spawnProbability) {
          spawnShootingStar();
        }

        // Update & draw shooting stars
        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const star = shootingStars[i];
          star.x += star.vx;
          star.y += star.vy;
          star.life++;

          // Subtle trailing micro-sparks
          if (Math.random() < 0.55) {
            star.sparks.push({
              x: star.x - star.vx * 0.4,
              y: star.y - star.vy * 0.4,
              vx: (Math.random() - 0.5) * 0.6,
              vy: (Math.random() - 0.5) * 0.6,
              alpha: 0.7,
              size: Math.random() * 1.3 + 0.4,
            });
          }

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
          if (star.hue === 'white') {
            grad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
            grad.addColorStop(0.25, `rgba(216, 180, 254, ${0.72 * fade})`);
            grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
          } else if (star.hue === 'amethyst') {
            grad.addColorStop(0, `rgba(250, 245, 255, ${0.95 * fade})`);
            grad.addColorStop(0.3, `rgba(192, 132, 252, ${0.78 * fade})`);
            grad.addColorStop(1, 'rgba(109, 40, 217, 0)');
          } else {
            grad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
            grad.addColorStop(0.22, `rgba(168, 85, 247, ${0.85 * fade})`);
            grad.addColorStop(1, 'rgba(88, 28, 135, 0)');
          }

          // Outer soft glow tail
          ctx.strokeStyle = grad;
          ctx.lineWidth = star.width * 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(star.x, star.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Core bright streak
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.88 * fade})`;
          ctx.lineWidth = star.width * 0.75;
          ctx.beginPath();
          ctx.moveTo(star.x, star.y);
          ctx.lineTo(
            star.x - (star.vx / speedMag) * (star.length * 0.38),
            star.y - (star.vy / speedMag) * (star.length * 0.38)
          );
          ctx.stroke();

          // Luminous star head halo
          const headGlow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, 12);
          headGlow.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
          headGlow.addColorStop(0.35, `rgba(192, 132, 252, ${0.55 * fade})`);
          headGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(star.x, star.y, 12, 0, Math.PI * 2);
          ctx.fill();

          // Update & draw sparks
          for (let j = star.sparks.length - 1; j >= 0; j--) {
            const sp = star.sparks[j];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.alpha -= 0.035;
            if (sp.alpha <= 0) {
              star.sparks.splice(j, 1);
            } else {
              ctx.fillStyle = `rgba(216, 180, 254, ${sp.alpha * fade})`;
              ctx.beginPath();
              ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          if (star.life >= star.maxLife || star.x > width + 220 || star.y > height + 220) {
            shootingStars.splice(i, 1);
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      if (interactive) {
        window.removeEventListener('click', handleCanvasClick);
      }
    };
  }, [interactive, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
