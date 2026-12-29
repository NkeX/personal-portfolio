import type { Motion } from "./scene";

const length = 640;
const gap = 4;
const knot = 346;

const points = Array.from({ length: length / gap + 1 }, (_, index) => {
  const x = index * gap;
  return {
    x,
    rest: 26 - 9 * (x / length) ** 2 + 2.4 * Math.sin(x / 110) +
      Math.sin(x * 0.035) * 0.72 + Math.cos(x * 0.113) * 0.32 + Math.sin(x * 0.28) * 0.14,
    twin: Math.sin(x * 0.031) * 1.36 + Math.sin(x * 0.09) * 0.89 - 0.5,
    fall: Math.sin(x * 0.028) * 12,
  };
});
const knotPoint = points.reduce((best, point) => Math.abs(point.x - knot) < Math.abs(best.x - knot) ? point : best);

/** The red thread as SVG paths. Without motion it is the resting shape used in the server markup. */
export function threadShape(motion?: Motion, ratio = 1) {
  const { power, intro } = motion ?? { power: 0, intro: 0 };
  const ticks = (motion?.clock ?? 0) / 275;
  const pointer = motion ? Math.min(1.04, Math.max(0.04, motion.x * ratio)) : 0;
  const lift = motion ? Math.min(15, Math.max(-13, (motion.y - 0.59) * 72)) : 0;

  function height({ x, rest, fall }: typeof points[number]) {
    if (!power) return rest + fall * intro;
    const pull = lift * Math.exp(-((x / length - pointer) ** 2) * 17);
    const loose = Math.sin(ticks - x * 0.021) * 2.8 + Math.cos(ticks * 0.7 + x * 0.032) * 1.3;
    return rest + (pull + loose) * power + fall * intro;
  }

  let main = "";
  let twin = "";
  for (const point of points) {
    const y = height(point);
    const command = `${point.x ? "L" : "M"}${point.x} `;
    main += command + y.toFixed(2);
    twin += command + (y + point.twin).toFixed(2);
  }
  const turn = -6 + power * 7 * Math.sin(ticks);
  return { main, twin, knot: `translate(${knot} ${height(knotPoint).toFixed(2)}) rotate(${turn.toFixed(2)})` };
}

/** Finds the thread rendered inside an area and returns a function that moves it. */
export function bindThread(area: HTMLElement) {
  const line = area.querySelector<HTMLElement>("[data-thread]");
  const [main, twin] = line?.querySelectorAll("path") ?? [];
  const tie = line?.querySelector("g");
  let resting = true;

  return (motion: Motion, width: number) => {
    const still = motion.power === 0 && motion.intro === 0;
    if (!line || !main || !twin || !tie || (still && resting)) return;
    resting = still;
    const shape = threadShape(motion, width / (line.clientWidth || width));
    main.setAttribute("d", shape.main);
    twin.setAttribute("d", shape.twin);
    tie.setAttribute("transform", shape.knot);
  };
}
