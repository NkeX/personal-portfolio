"use client";

import { useEffect, useRef } from "react";
import styles from "./home.module.css";

type Point = { x: number; y: number };
type Particle = Point & { phase: number; size: number; opacity: number; drift: number };

function createParticles(
  mask: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  wordmark: string,
  width: number,
  height: number,
) {
  mask.width = width;
  mask.height = height;
  context.font = `800 ${Math.round(width * 0.32)}px Arial, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  const bounds = context.measureText(wordmark);
  const baseline = (height + bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2;
  context.fillText(wordmark, width / 2, baseline, width * 0.84);

  const { data } = context.getImageData(0, 0, width, height);
  const alphaAt = (x: number, y: number) => data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3];
  const step = Math.max(1.05, width / 345);
  const particles: Particle[] = [];
  let seed = 7243;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const alpha = alphaAt(x, y);
      const inside = alpha > 150 && random() < 0.64;
      const halo = alpha < 25 && random() < 0.28 && (
        alphaAt(x - step, y) > 150 || alphaAt(x + step, y) > 150 ||
        alphaAt(x, y - step) > 150 || alphaAt(x, y + step) > 150
      );
      if (inside || halo) {
        particles.push({
          x: x + (random() - 0.5) * step,
          y: y + (random() - 0.5) * step,
          phase: random() * Math.PI * 2,
          size: 0.7 + random() * 0.46,
          opacity: halo ? 0.32 : 0.53 + random() * 0.44,
          drift: 0.3 + random() * 0.8,
        });
      }
    }
  }
  return particles;
}

export function ParticleLogo({ wordmark }: { wordmark: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvasRef.current;
    const renderingContext = element?.getContext("2d");
    const mask = document.createElement("canvas");
    const rasterContext = mask.getContext("2d", { willReadFrequently: true });
    if (!element || !renderingContext || !rasterContext) return;

    const canvas = element;
    const context = renderingContext;
    const maskContext = rasterContext;
    const color = getComputedStyle(canvas).getPropertyValue("--color-particle").trim();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let scale = 1;
    let pointer: Point | null = null;
    let frameId: number | null = null;
    let lastDraw: number | null = null;
    let time = 0;

    function paint(animated: boolean) {
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;

      for (const particle of particles) {
        let { x, y } = particle;
        if (animated) {
          x += Math.sin(time * 1.25 + particle.phase) * particle.drift;
          y += Math.cos(time + particle.phase) * particle.drift;
          if (pointer) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance > 0 && distance < 54) {
              const strength = 7 * (1 - distance / 54) ** 2 / distance;
              x += dx * strength;
              y += dy * strength;
            }
          }
        }

        context.globalAlpha = particle.opacity;
        const side = Math.max(1, Math.round(particle.size * scale)) / scale;
        context.fillRect(Math.round(x * scale) / scale, Math.round(y * scale) / scale, side, side);
      }
      context.globalAlpha = 1;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const newWidth = Math.round(rect.width);
      const newHeight = Math.round(rect.height);
      const newScale = Math.min(window.devicePixelRatio || 1, 2);
      if (!newWidth || !newHeight || (width === newWidth && height === newHeight && scale === newScale)) return;

      width = newWidth;
      height = newHeight;
      scale = newScale;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      particles = createParticles(mask, maskContext, wordmark, width, height);
      paint(false);
      if (particles.length > 0) canvas.dataset.ready = "true";
    }

    function frame(timestamp: number) {
      if (lastDraw === null || timestamp - lastDraw >= 32) {
        time += lastDraw === null ? 0 : Math.min(timestamp - lastDraw, 50) / 1000;
        lastDraw = timestamp;
        paint(true);
      }
      frameId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = null;
      lastDraw = null;
      pointer = null;
    }

    function syncMotion() {
      stop();
      if (document.hidden) return;
      if (reducedMotion.matches) {
        paint(false);
      } else {
        frameId = window.requestAnimationFrame(frame);
      }
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || reducedMotion.matches || document.hidden) return;
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    function leave() {
      pointer = null;
    }

    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resize);
    observer?.observe(canvas);
    window.addEventListener("resize", resize);
    reducedMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    resize();
    syncMotion();

    return () => {
      stop();
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      reducedMotion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      delete canvas.dataset.ready;
    };
  }, [wordmark]);

  return (
    <div className={styles.logo} aria-hidden="true">
      <canvas ref={canvasRef} />
      <span className={styles.fallback}>{wordmark}</span>
    </div>
  );
}
