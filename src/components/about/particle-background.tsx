"use client";

import { useEffect, useRef } from "react";
import styles from "./about.module.css";

type Particle = { x: number; y: number; vx: number; vy: number };

const frameInterval = 1000 / 30;
const linkRadius = 118;

export function ParticleBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let raf: number | null = null;
    let lastFrame: number | null = null;

    function paint(seconds: number) {
      if (!context) return;
      context.clearRect(0, 0, width, height);

      for (const point of particles) {
        point.x = (point.x + point.vx * seconds + width) % width;
        point.y = (point.y + point.vy * seconds + height) % height;
      }

      context.lineWidth = 0.65;
      context.fillStyle = "rgba(172, 151, 221, .45)";
      for (let index = 0; index < particles.length; index += 1) {
        const point = particles[index];
        context.beginPath();
        context.arc(point.x, point.y, 1.15, 0, Math.PI * 2);
        context.fill();

        for (let next = index + 1; next < particles.length; next += 1) {
          const other = particles[next];
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance >= linkRadius) continue;
          context.strokeStyle = `rgba(155, 140, 191, ${(1 - distance / linkRadius) * 0.27})`;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      }
    }

    function resize() {
      if (!canvas || !context || motion.matches) return;
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(bounds.width));
      height = Math.max(1, Math.round(bounds.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(56, Math.max(16, Math.round(width * height / 16700)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
      }));
      paint(0);
      canvas.dataset.ready = "true";
    }

    function frame(now: number) {
      if (lastFrame === null || now - lastFrame >= frameInterval) {
        paint(lastFrame === null ? 0 : Math.min((now - lastFrame) / 1000, 0.06));
        lastFrame = now;
      }
      raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (raf !== null) window.cancelAnimationFrame(raf);
      raf = null;
      lastFrame = null;
    }

    function syncMotion() {
      stop();
      if (motion.matches || document.hidden) return;
      resize();
      raf = window.requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncMotion);
    motion.addEventListener("change", syncMotion);
    syncMotion();

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncMotion);
      motion.removeEventListener("change", syncMotion);
      delete canvas.dataset.ready;
    };
  }, []);

  return (
    <div className={styles.particleBackground} aria-hidden="true">
      <canvas ref={ref} />
      <svg className={styles.staticParticles} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" focusable="false">
        <path d="M75 132 131 57 216 85 270 146M1341 152l72-89 84 44 38 92M32 622l112-36 81 49M1339 590l91 56 108-23" />
        <g>
          <circle cx="75" cy="132" r="2" /><circle cx="131" cy="57" r="2" />
          <circle cx="216" cy="85" r="2" /><circle cx="270" cy="146" r="2" />
          <circle cx="1341" cy="152" r="2" /><circle cx="1413" cy="63" r="2" />
          <circle cx="1497" cy="107" r="2" /><circle cx="1535" cy="199" r="2" />
          <circle cx="32" cy="622" r="2" /><circle cx="144" cy="586" r="2" />
          <circle cx="225" cy="635" r="2" /><circle cx="1339" cy="590" r="2" />
          <circle cx="1430" cy="646" r="2" /><circle cx="1538" cy="623" r="2" />
        </g>
      </svg>
    </div>
  );
}
