import { useEffect, useRef } from 'react';

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  speed: number;
  band: number;
}

// Fondo interactivo de ondas líquidas con refracción tipo glass (Pond Ripple)
export function WaterRippleBg({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ripples: Ripple[] = [];
    let rafId = 0;
    let lastSpawn = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGlassRing = (x: number, y: number, r: number, band: number, alpha: number, isDark: boolean) => {
      if (r <= 2) return;
      const inner = Math.max(0, r - band);
      const outer = r + band;
      const grad = ctx.createRadialGradient(x, y, inner, x, y, outer);

      if (isDark) {
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.32, `rgba(14, 165, 233, ${alpha * 0.14})`);
        grad.addColorStop(0.5, `rgba(186, 230, 253, ${alpha * 0.34})`);
        grad.addColorStop(0.68, `rgba(29, 111, 214, ${alpha * 0.16})`);
        grad.addColorStop(1, 'rgba(29, 111, 214, 0)');
      } else {
        grad.addColorStop(0, 'rgba(29, 111, 214, 0)');
        grad.addColorStop(0.3, `rgba(29, 111, 214, ${alpha * 0.12})`);
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.72})`);
        grad.addColorStop(0.66, `rgba(74, 144, 226, ${alpha * 0.22})`);
        grad.addColorStop(1, 'rgba(74, 144, 226, 0)');
      }

      ctx.beginPath();
      ctx.arc(x, y, outer, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Reflejo especular direccional en el borde superior izquierdo (efecto lente glass)
      ctx.beginPath();
      ctx.arc(x, y, r, Math.PI * 0.95, Math.PI * 1.65);
      ctx.strokeStyle = isDark ? `rgba(224, 242, 254, ${alpha * 0.42})` : `rgba(255, 255, 255, ${alpha * 0.85})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Contraste de refracción opuesto en el borde inferior derecho
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI * 0.05, Math.PI * 0.65);
      ctx.strokeStyle = isDark ? `rgba(56, 189, 248, ${alpha * 0.26})` : `rgba(29, 111, 214, ${alpha * 0.24})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const isDark = document.documentElement.dataset.theme === 'dark';

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed;
        rp.speed *= 0.986;
        rp.alpha *= 0.974;

        if (rp.r >= rp.maxR || rp.alpha < 0.015 || rp.speed < 0.16) {
          ripples.splice(i, 1);
          continue;
        }

        drawGlassRing(rp.x, rp.y, rp.r, rp.band, rp.alpha, isDark);
        if (rp.r > 28) drawGlassRing(rp.x, rp.y, rp.r * 0.62, rp.band * 0.72, rp.alpha * 0.55, isDark);
      }

      if (ripples.length > 0) rafId = requestAnimationFrame(draw);
      else rafId = 0;
    };

    const spawn = (x: number, y: number, strong = false) => {
      ripples.push({
        x,
        y,
        r: strong ? 10 : 6,
        maxR: strong ? 280 : 185,
        alpha: strong ? 0.52 : 0.32,
        speed: strong ? 3.2 : 2.2,
        band: strong ? 18 : 13,
      });
      if (ripples.length > 18) ripples.shift();
      if (!rafId) rafId = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 70) return;
      lastSpawn = now;
      spawn(e.clientX, e.clientY, false);
    };

    const onDown = (e: PointerEvent) => spawn(e.clientX, e.clientY, true);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    spawn(window.innerWidth * 0.68, window.innerHeight * 0.34, true);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
