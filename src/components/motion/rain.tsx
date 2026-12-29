"use client";

import { useEffect, useRef } from "react";
import { clamp, seededRandom, startScene, type Motion, type Surface } from "./scene";
import { bindThread } from "./thread-shape";
import styles from "./motion.module.css";

type Drop = { x: number; y: number; depth: number; length: number; alpha: number; speed: number; width: number };
type Speck = { x: number; y: number; size: number; alpha: number };
type Weather = { drops: Drop[]; specks: Speck[]; strokes: number[][] };

const visibility = 0.8;
const brightest = 0.75 * 0.33 * visibility;
const shades = 16;
const widths = 4;
const speckShades = 8;

function createWeather({ width, height }: Surface): Weather {
  const random = seededRandom(5122);
  const drops = Array.from({ length: Math.floor(width * height / 1110) }, () => {
    const depth = random() ** 3;
    return {
      x: random() * width, y: random() * height, depth,
      length: 1.75 + depth * 13 + random() * 5,
      alpha: 0.15 + 0.6 * random(),
      speed: 3 + depth * 10 + random() * 4,
      width: Math.min(widths - 1, Math.floor(depth * widths)),
    };
  });
  const specks = Array.from({ length: Math.ceil(width * 0.14) }, () => ({
    x: random() * width, y: random() * height, size: random() * 0.75 + 0.28, alpha: random() * 0.46,
  })).sort((a, b) => a.alpha - b.alpha);
  return { drops, specks, strokes: Array.from({ length: shades * widths }, () => []) };
}

function drawWeather({ context, width, height }: Surface, { drops, specks, strokes }: Weather, motion: Motion) {
  const { power, step, clock } = motion;
  const wind = -0.13 + (motion.x - 0.65) * 0.11 * power;
  context.clearRect(0, 0, width, height);

  for (const drop of drops) {
    if (power) {
      const travel = step * power * drop.speed;
      drop.x += wind * travel;
      drop.y += travel;
      if (drop.y > height + 20) {
        drop.y -= height + 40;
        drop.x += width * 0.094;
      }
      if (drop.x < 0) drop.x += width;
      if (drop.x > width) drop.x -= width;
    }
    // Drops fade out behind the title. Close shades share one stroke call.
    const alpha = drop.alpha * (0.04 + clamp((drop.x / width - 0.22) * 2) * 0.29) * visibility;
    const shade = Math.min(shades - 1, Math.floor(alpha / brightest * shades));
    strokes[drop.width * shades + shade].push(drop.x, drop.y, drop.length);
  }

  context.strokeStyle = "#e0e6ea";
  strokes.forEach((stroke, index) => {
    if (stroke.length === 0) return;
    context.globalAlpha = (index % shades + 0.5) / shades * brightest;
    context.lineWidth = 0.36 + (Math.floor(index / shades) + 0.35) / widths * 0.55;
    context.beginPath();
    for (let i = 0; i < stroke.length; i += 3) {
      context.moveTo(stroke[i], stroke[i + 1]);
      context.lineTo(stroke[i] + wind * stroke[i + 2], stroke[i + 1] + stroke[i + 2]);
    }
    context.stroke();
    stroke.length = 0;
  });

  context.fillStyle = "#e4ebec";
  const group = Math.ceil(specks.length / speckShades);
  for (let start = 0; start < specks.length; start += group) {
    const batch = specks.slice(start, start + group);
    context.globalAlpha = batch[batch.length >> 1].alpha * (0.42 + 0.5 * power);
    context.beginPath();
    for (const speck of batch) {
      const drift = power * (0.2 + speck.alpha) * 20;
      const x = speck.x + drift * Math.sin(speck.y + clock / 910);
      const y = speck.y - drift;
      context.moveTo(x + speck.size, y);
      context.arc(x, y, speck.size, 0, Math.PI * 2);
    }
    context.fill();
  }
  context.globalAlpha = 1;
}

/** Rain over the parent element; it also moves the thread rendered there. */
export function Rain({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    if (!canvas || !area) return;
    const moveThread = bindThread(area);
    return startScene(canvas, {
      area, maxScale: 1.5, arrival: 2150, followScroll: true,
      create: createWeather,
      draw(surface, weather, motion) {
        drawWeather(surface, weather, motion);
        moveThread(motion, surface.width);
      },
    });
  }, []);

  return <canvas ref={ref} className={`${styles.canvas} ${className}`} aria-hidden="true" />;
}
