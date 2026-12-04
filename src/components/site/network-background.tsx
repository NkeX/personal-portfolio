"use client";

import { useEffect, useRef } from "react";
import styles from "./network-background.module.css";

type Point = { x: number; y: number };
type Node = Point & { origin: Point; phase: number; speed: number };

const frameInterval = 1000 / 30;
const nodeRadius = 1.5;
const nodeOpacity = 0.35;

function linkRadius(width: number) {
  return Math.min(190, Math.max(150, width * 0.075));
}

function makeNodes(width: number, height: number) {
  let seed = 7;

  function random() {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  return Array.from({ length: Math.min(120, Math.max(14, Math.round(width * height / 20000))) }, () => {
    const origin = { x: random() * width, y: random() * height };
    return { ...origin, origin, phase: random() * Math.PI * 2, speed: 0.2 + random() * 0.25 };
  });
}

function linkOpacity(distance: number, radius: number) {
  return Math.max(0, 1 - distance / radius) * 0.2;
}

function drawNetwork(context: CanvasRenderingContext2D, nodes: Node[], width: number, height: number, pointer: Point | null) {
  context.clearRect(0, 0, width, height);
  context.lineWidth = 1;
  const radius = linkRadius(width);
  const pointerRadius = radius * 1.33;

  function connect(from: Point, to: Point, opacity: number) {
    context.strokeStyle = `rgba(255,255,255,${opacity})`;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.stroke();
  }

  for (const [index, node] of nodes.entries()) {
    for (let next = index + 1; next < nodes.length; next += 1) {
      const other = nodes[next];
      const opacity = linkOpacity(Math.hypot(node.x - other.x, node.y - other.y), radius);
      if (opacity > 0) connect(node, other, opacity);
    }

    const proximity = pointer
      ? Math.max(0, 1 - Math.hypot(node.x - pointer.x, node.y - pointer.y) / pointerRadius)
      : 0;
    if (pointer && proximity > 0) connect(node, pointer, proximity * 0.6);

    context.fillStyle = `rgba(255,255,255,${nodeOpacity + proximity * 0.5})`;
    context.beginPath();
    context.arc(node.x, node.y, nodeRadius, 0, Math.PI * 2);
    context.fill();
  }
}

function moveNodes(nodes: Node[], width: number, height: number, seconds: number, pointer: Point | null) {
  const radius = linkRadius(width);
  for (const node of nodes) {
    let x = node.origin.x + Math.cos(seconds * node.speed + node.phase) * 9;
    let y = node.origin.y + Math.sin(seconds * node.speed * 0.9 + node.phase) * 9;

    if (pointer) {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0 && distance < radius) {
        const push = (1 - distance / radius) * 34 / distance;
        x += dx * push;
        y += dy * push;
      }
    }

    node.x += (Math.min(width, Math.max(0, x)) - node.x) * 0.1;
    node.y += (Math.min(height, Math.max(0, y)) - node.y) * 0.1;
  }
}

function StaticNetwork({ width, height, className }: { width: number; height: number; className: string }) {
  const nodes = makeNodes(width, height);
  const radius = linkRadius(width);

  return (
    <svg
      className={`${styles.staticParticles} ${className}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor">
        {nodes.flatMap((node, index) => nodes.slice(index + 1).map((other, offset) => {
          const opacity = linkOpacity(Math.hypot(node.x - other.x, node.y - other.y), radius);
          return opacity > 0 && (
            <line
              key={`${index}-${offset}`}
              x1={node.x}
              y1={node.y}
              x2={other.x}
              y2={other.y}
              strokeOpacity={opacity}
              vectorEffect="non-scaling-stroke"
            />
          );
        }))}
      </g>
      <g fill="currentColor" opacity={nodeOpacity}>
        {nodes.map(({ x, y }, index) => <circle key={index} cx={x} cy={y} r={nodeRadius} />)}
      </g>
    </svg>
  );
}

export function NetworkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const drawingContext = canvas?.getContext("2d");
    if (!canvas || !drawingContext) return;

    const context = drawingContext;
    const surface = canvas;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let nodes: Node[] = [];
    let pointer: Point | null = null;
    let width = 0;
    let height = 0;
    let request: number | null = null;
    let lastFrame: number | null = null;
    let seconds = 0;
    let staticPainted = false;

    const canPaint = () => !document.hidden && width > 0 && height > 0;

    function paintFrame(now: number) {
      request = null;
      if (!canPaint()) return;

      if (motion.matches) {
        for (const node of nodes) {
          node.x = node.origin.x;
          node.y = node.origin.y;
        }
        drawNetwork(context, nodes, width, height, null);
        surface.dataset.ready = "true";
        staticPainted = true;
        lastFrame = null;
        return;
      }

      const elapsed = lastFrame === null ? frameInterval : now - lastFrame;

      if (elapsed >= frameInterval) {
        const remainder = elapsed % frameInterval;
        lastFrame = now - remainder;
        seconds += Math.min(elapsed - remainder, frameInterval * 2) / 1000;
        moveNodes(nodes, width, height, seconds, pointer);
        drawNetwork(context, nodes, width, height, pointer);
        if (!surface.dataset.ready) surface.dataset.ready = "true";
      }

      request = window.requestAnimationFrame(paintFrame);
    }

    function stop() {
      if (request !== null) window.cancelAnimationFrame(request);
      request = null;
      lastFrame = null;
    }

    function sync() {
      if (!canPaint()) {
        stop();
        return;
      }
      if (!motion.matches) staticPainted = false;
      if (request === null && !staticPainted) request = window.requestAnimationFrame(paintFrame);
    }

    function resize() {
      const nextWidth = surface.clientWidth;
      const nextHeight = surface.clientHeight;
      if (nextWidth === width && nextHeight === height) return;
      width = nextWidth;
      height = nextHeight;
      staticPainted = false;
      delete surface.dataset.ready;

      if (width > 0 && height > 0) {
        // Cap the backing store on high-density and ultrawide displays.
        const scale = Math.min(window.devicePixelRatio || 1, 2, 4096 / width, 4096 / height, Math.sqrt(8_000_000 / (width * height)));
        surface.width = Math.max(1, Math.floor(width * scale));
        surface.height = Math.max(1, Math.floor(height * scale));
        context.setTransform(surface.width / width, 0, 0, surface.height / height, 0, 0);
        nodes = makeNodes(width, height);
      }
      sync();
    }

    function trackPointer(event: PointerEvent) {
      if (!motion.matches && event.isPrimary) pointer = { x: event.clientX, y: event.clientY };
    }

    function clearPointer() {
      pointer = null;
    }

    function endTouch(event: PointerEvent) {
      if (event.isPrimary && event.pointerType !== "mouse") clearPointer();
    }

    function resetInteraction() {
      clearPointer();
      sync();
    }

    const pointerEvents = { pointermove: trackPointer, pointerdown: trackPointer, pointerup: endTouch, pointercancel: clearPointer };
    for (const [type, listener] of Object.entries(pointerEvents)) {
      window.addEventListener(type, listener as EventListener, { passive: true });
    }
    window.addEventListener("blur", clearPointer);
    document.documentElement.addEventListener("pointerleave", clearPointer);
    document.addEventListener("visibilitychange", resetInteraction);
    motion.addEventListener("change", resetInteraction);
    const dimensions = new ResizeObserver(resize);
    dimensions.observe(surface);
    resize();

    return () => {
      stop();
      dimensions.disconnect();
      for (const [type, listener] of Object.entries(pointerEvents)) {
        window.removeEventListener(type, listener as EventListener);
      }
      window.removeEventListener("blur", clearPointer);
      document.documentElement.removeEventListener("pointerleave", clearPointer);
      document.removeEventListener("visibilitychange", resetInteraction);
      motion.removeEventListener("change", resetInteraction);
      delete canvas.dataset.ready;
    };
  }, []);

  return (
    <>
      <canvas className={styles.particleCanvas} ref={ref} aria-hidden="true" />
      <StaticNetwork width={390} height={844} className={styles.staticMobile} />
      <StaticNetwork width={1600} height={784} className={styles.staticDesktop} />
    </>
  );
}
