"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** Shifts the cover a few pixels against the mouse. */
export function PanArea({ className, children }: { className: string; children: ReactNode }) {
  const area = useRef<HTMLElement>(null);

  function pan(x: number, y: number) {
    area.current?.style.setProperty("--pan-x", `${x.toFixed(1)}px`);
    area.current?.style.setProperty("--pan-y", `${y.toFixed(1)}px`);
  }

  function follow({ pointerType, clientX, clientY, currentTarget }: PointerEvent) {
    if (pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = currentTarget.getBoundingClientRect();
    pan((0.5 - (clientX - box.left) / box.width) * 10, (0.5 - (clientY - box.top) / box.height) * 6);
  }

  return (
    <header ref={area} className={className} data-poster onPointerMove={follow} onPointerLeave={() => pan(0, 0)}>
      {children}
    </header>
  );
}
