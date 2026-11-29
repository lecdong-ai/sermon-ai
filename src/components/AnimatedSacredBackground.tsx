'use client';

import { useEffect, useRef } from 'react';

interface EmberMote {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
  warm: boolean;
}

export default function AnimatedSacredBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect user reduced-motion preference — keep calm static ambient gradients only
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let isPaused = document.visibilityState === 'hidden';
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Subtle, sparse candlelight dust motes (lightweight & calm)
    const count = Math.min(Math.max(Math.floor((width * height) / 68000), 12), 24);
    const motes: EmberMote[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.7,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -(Math.random() * 0.16 + 0.06),
      baseAlpha: Math.random() * 0.18 + 0.08,
      phase: (idx / count) * Math.PI * 2 + Math.random(),
      warm: Math.random() > 0.3,
    }));

    let time = 0;
    let lastFrameTime = 0;
    const frameInterval = 1000 / 30; // Calm 30fps cap for low CPU/GPU usage

    const render = (now: number) => {
      if (isPaused) return;
      animationFrameId = requestAnimationFrame(render);

      if (now - lastFrameTime < frameInterval) return;
      lastFrameTime = now;
      time += 0.012;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx + Math.sin(time + m.phase) * 0.08;
        m.y += m.vy;

        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const alpha = Math.max(
          0.04,
          Math.min(0.32, m.baseAlpha + Math.sin(time * 0.9 + m.phase) * 0.08)
        );

        const haloRadius = m.radius * 4;
        const glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, haloRadius);
        if (m.warm) {
          glow.addColorStop(0, `rgba(245, 185, 66, ${alpha})`);
          glow.addColorStop(0.5, `rgba(245, 185, 66, ${alpha * 0.25})`);
          glow.addColorStop(1, 'rgba(245, 185, 66, 0)');
        } else {
          glow.addColorStop(0, `rgba(186, 200, 255, ${alpha * 0.85})`);
          glow.addColorStop(0.5, `rgba(99, 102, 241, ${alpha * 0.2})`);
          glow.addColorStop(1, 'rgba(99, 102, 241, 0)');
        }

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(m.x, m.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const handleVisibilityChange = () => {
      isPaused = document.visibilityState === 'hidden';
      if (!isPaused) {
        lastFrameTime = 0;
        animationFrameId = requestAnimationFrame(render);
      } else if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!isPaused) {
      animationFrameId = requestAnimationFrame(render);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#0B1020]"
      aria-hidden="true"
    >
      {/* Calm static candlelight & midnight study gradients (zero jitter) */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[920px] h-[540px] rounded-full opacity-90"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245, 185, 66, 0.11) 0%, rgba(245, 185, 66, 0.03) 45%, rgba(11, 16, 32, 0) 75%)',
        }}
      />
      <div
        className="absolute top-[18%] -right-24 w-[620px] h-[620px] rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(circle at center, rgba(59, 91, 219, 0.10) 0%, rgba(59, 91, 219, 0.02) 50%, rgba(11, 16, 32, 0) 75%)',
        }}
      />

      {/* Lightweight drifting candlelight dust motes */}
      <canvas ref={canvasRef} className="w-full h-full block opacity-90" />
    </div>
  );
}
