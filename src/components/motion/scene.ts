export type Surface = { context: CanvasRenderingContext2D; width: number; height: number; scale: number };

/** Pointer position inside the area (0–1) and how strongly the scene reacts at this moment. */
export type Motion = { x: number; y: number; clock: number; power: number; intro: number; step: number };

type SceneOptions<Model> = {
  area: HTMLElement;
  maxScale: number;
  arrival: number;
  followScroll?: boolean;
  create: (surface: Surface) => Model;
  draw: (surface: Surface, model: Model, motion: Motion) => void;
};

const introTime = 850;

export function clamp(value: number, low = 0, high = 1) {
  return Math.max(low, Math.min(high, value));
}

export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Draws a canvas only while something happens: on arrival, near the pointer, or while scrolling.
 * A resting, hidden or off-screen scene keeps its last picture and costs nothing.
 */
export function startScene<Model>(canvas: HTMLCanvasElement, options: SceneOptions<Model>) {
  const { area, maxScale, arrival, followScroll, create, draw } = options;
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motion: Motion = { x: 0.64, y: 0.53, clock: 0, power: 0, intro: 0, step: 1 };
  const target = { x: motion.x, y: motion.y };
  let surface: Surface | null = null;
  let model: Model | null = null;
  let onScreen = true;
  let frame = 0;
  let last = 0;
  let born = performance.now();
  let activeUntil = born + arrival;

  function render(now: number) {
    frame = 0;
    if (!surface || model === null || document.hidden) return;

    const moving = !reduced.matches;
    const energy = moving ? clamp((activeUntil - now) / 710) : 0;
    const progress = moving ? clamp((now - born) / introTime) : 1;
    motion.step = clamp((now - last) / 16.67, 0.25, 3);
    last = now;

    const ease = 1 - 0.81 ** motion.step;
    motion.x += (target.x - motion.x) * ease;
    motion.y += (target.y - motion.y) * ease;
    motion.power = moving ? motion.power + (energy - motion.power) * ease : 0;
    if (motion.power < 0.004 && energy === 0) motion.power = 0;
    motion.intro = (1 - progress) ** 3;

    const active = motion.power > 0 || motion.intro > 0 || energy > 0;
    if (active) motion.clock += motion.step * 16.67;
    draw(surface, model, motion);
    if (active && onScreen) frame = requestAnimationFrame(render);
  }

  function wake(duration: number) {
    if (reduced.matches || !onScreen) return;
    activeUntil = Math.max(activeUntil, performance.now() + duration);
    if (!frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!context || !width || !height || (surface?.width === width && surface.height === height)) return;
    const scale = clamp(window.devicePixelRatio || 1, 1, maxScale);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    surface = { context, width, height, scale };
    model = create(surface);
    cancelAnimationFrame(frame);
    render(performance.now());
  }

  function follow(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    target.x = clamp((event.clientX - box.left) / box.width, -0.1, 1.1);
    target.y = clamp((event.clientY - box.top) / box.height, -0.1, 1.1);
    wake(1780);
  }

  function leave() {
    activeUntil = Math.min(activeUntil, performance.now() + 530);
  }

  function reveal() {
    wake(1040);
  }

  function redraw() {
    cancelAnimationFrame(frame);
    render(performance.now());
  }

  const passive = { passive: true };
  area.addEventListener("pointermove", follow, passive);
  area.addEventListener("pointerdown", follow, passive);
  area.addEventListener("pointerleave", leave);
  area.addEventListener("focusin", reveal);
  if (followScroll) window.addEventListener("scroll", reveal, passive);
  reduced.addEventListener("change", redraw);
  document.addEventListener("visibilitychange", redraw);

  const dimensions = new ResizeObserver(resize);
  dimensions.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen && !frame) redraw();
  });
  visibility.observe(canvas);

  born = last = performance.now();
  activeUntil = born + arrival;
  resize();

  return () => {
    cancelAnimationFrame(frame);
    dimensions.disconnect();
    visibility.disconnect();
    area.removeEventListener("pointermove", follow);
    area.removeEventListener("pointerdown", follow);
    area.removeEventListener("pointerleave", leave);
    area.removeEventListener("focusin", reveal);
    window.removeEventListener("scroll", reveal);
    reduced.removeEventListener("change", redraw);
    document.removeEventListener("visibilitychange", redraw);
  };
}
