"use client";

import { useEffect, useRef } from "react";
import { wordmark } from "@/components/site/wordmark";
import { clamp, seededRandom, startScene, type Motion, type Surface } from "./scene";
import { bindThread } from "./thread-shape";
import styles from "./motion.module.css";

const mask = { width: 1100, height: 370, scale: 8 };
const shades = 24;
const faintest = 0.31;
const shadeRange = 0.68;
/** Numbers stored per grain: x, y, size and two scatter directions. */
const stride = 5;

type Box = { left: number; top: number; right: number; bottom: number };
/** `touched` is the part changed by the pointer in the last frame, null when everything has to be drawn. */
type Grains = { data: Float32Array; ends: number[]; touched: Box | null };

function readWordmark() {
  const canvas = document.createElement("canvas");
  canvas.width = mask.width;
  canvas.height = mask.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.scale(mask.scale, mask.scale);
  context.fill(new Path2D(wordmark.path), "evenodd");
  return context.getImageData(0, 0, mask.width, mask.height).data;
}

function createGrains(pixels: Uint8ClampedArray, { width, height }: Surface): Grains {
  const random = seededRandom(880127);
  const signWidth = Math.min(width * 0.817, height * 2.67);
  const signHeight = signWidth * mask.height / mask.width;
  const left = (width - signWidth) / 2;
  const top = (height - signHeight) / 2;
  const gain = clamp(signWidth / 738, 0.93, 1.58);
  const groups: number[][] = Array.from({ length: shades }, () => []);

  for (let attempts = Math.floor(clamp(width * height * 0.215, 11000, 96000)); attempts > 0; attempts -= 1) {
    const x = random();
    const y = random();
    if (pixels[(Math.floor(y * mask.height) * mask.width + Math.floor(x * mask.width)) * 4 + 3] < 120) continue;
    const scatter = random() ** 14 * 0.09 * (0.3 + x);
    const shiftX = (random() - 0.5) * scatter * width;
    const shiftY = (random() - 0.5) * scatter * height * 1.73;
    const size = (0.53 + random() * 0.94) * gain;
    const shade = Math.floor(random() * shades);
    groups[shade].push(
      left + x * signWidth + shiftX, top + y * signHeight + shiftY, size,
      (random() - 0.5) * 2, (random() - 0.5) * 2,
    );
  }

  const data = new Float32Array(groups.reduce((total, group) => total + group.length, 0));
  let end = 0;
  const ends = groups.map((group) => {
    data.set(group, end);
    return end += group.length;
  });
  return { data, ends, touched: null };
}

/** The part that differs from the last frame: around the pointer now and around it before. */
function changedPart(before: Box | null, now: Box | null, { width, height, scale }: Surface): Box {
  if (!before) return { left: 0, top: 0, right: width, bottom: height };
  const area = now ?? before;
  // Whole pixels, otherwise the border of the redrawn part would show.
  return {
    left: Math.floor(Math.min(before.left, area.left) * scale) / scale,
    top: Math.floor(Math.min(before.top, area.top) * scale) / scale,
    right: Math.ceil(Math.max(before.right, area.right) * scale) / scale,
    bottom: Math.ceil(Math.max(before.bottom, area.bottom) * scale) / scale,
  };
}

function drawGrains(surface: Surface, grains: Grains, { x, y, power, intro }: Motion) {
  const { context, width, height } = surface;
  const { data, ends } = grains;
  const pointerX = width * x;
  const pointerY = height * y;
  const radius = width * 0.134;
  const moving = power > 0 || intro > 0;
  // No grain lands farther than this from the pointer that pushes it.
  const reach = radius * 1.3 + 3;
  const touched = power > 0 && intro === 0
    ? { left: pointerX - reach, top: pointerY - reach, right: pointerX + reach, bottom: pointerY + reach } : null;
  const { left, top, right, bottom } = changedPart(intro > 0 ? null : grains.touched, touched, surface);
  grains.touched = touched;

  context.save();
  context.beginPath();
  context.rect(left, top, right - left, bottom - top);
  context.clip();
  context.clearRect(left, top, right - left, bottom - top);
  context.fillStyle = "#f8f6ec";

  let index = 0;
  ends.forEach((end, shade) => {
    context.globalAlpha = (faintest + (shade + 0.5) / shades * shadeRange) * (1 - intro * 0.66);
    for (; index < end; index += stride) {
      let grainX = data[index];
      let grainY = data[index + 1];
      if (moving) {
        const spreadX = data[index + 3];
        const spreadY = data[index + 4];
        const dx = grainX - pointerX;
        const dy = grainY - pointerY;
        const distance = Math.sqrt(dx * dx + dy * dy) + 0.01;
        if (power && distance < radius) {
          const push = power * (1 - distance / radius) ** 2 * radius * 0.94;
          grainX += push * (dx / distance + 0.36 * spreadX);
          grainY += push * (dy / distance + 0.36 * spreadY);
        }
        grainX += intro * spreadX * width * 0.27;
        grainY += intro * spreadY * height * 0.6;
      }
      const size = data[index + 2];
      if (grainX > right || grainY > bottom || grainX + size < left || grainY + size < top) continue;
      context.fillRect(grainX, grainY, size, size);
    }
  });
  context.restore();
}

/** The wordmark made of grains; it also moves the thread rendered in the same parent. */
export function Signature() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    const pixels = readWordmark();
    if (!canvas || !area || !pixels) return;
    const moveThread = bindThread(area);
    return startScene(canvas, {
      area, maxScale: 2.1, arrival: 730,
      create: (surface) => createGrains(pixels, surface),
      draw(surface, grains, motion) {
        drawGrains(surface, grains, motion);
        moveThread(motion, surface.width);
      },
    });
  }, []);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
