"use client";

import Image from "next/image";
import {
  useEffect, useLayoutEffect, useRef, useState,
  type KeyboardEvent, type MouseEvent, type PointerEvent, type TouchEvent,
} from "react";
import type { Dictionary } from "@/i18n/dictionary";
import { publicMediaPath } from "@/lib/projects/assets";
import type { ProjectGalleryImage } from "@/types/project";
import styles from "./project-viewer.module.css";

export type ViewerLabels = Pick<Dictionary,
  "gallery" | "imageError" | "previousImage" | "nextImage" | "zoomIn" | "zoomOut" | "closeImage">;

type Point = { x: number; y: number };

const pinched = () => (window.visualViewport?.scale ?? 1) > 1.05;

function canPan(area: HTMLElement, from: Point, to: { clientX: number; clientY: number }) {
  const x = to.clientX - from.x;
  if (Math.abs(x) <= Math.abs(to.clientY - from.y)) return true;
  return x > 0 ? area.scrollLeft > 0 : area.scrollLeft < area.scrollWidth - area.clientWidth - 1;
}

const twoDigits = (value: number) => String(value).padStart(2, "0");

export function ProjectViewer({ title, images, index, previewSizes, labels, onSelect, onClose }: {
  title: string; images: ProjectGalleryImage[]; index: number; previewSizes: string; labels: ViewerLabels;
  onSelect: (index: number) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const drag = useRef<Point & { moved: boolean }>({ x: 0, y: 0, moved: false });
  const touch = useRef<Point | null>(null);
  const [zoom, setZoom] = useState<Point & { width: number } | null>(null);
  const [loadedPath, setLoadedPath] = useState<string | null>(null);
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const { path, alt } = images[index];
  const failed = failedPath === path;
  const loading = loadedPath !== path && !failed;
  const following = images[(index + 1) % images.length].path;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  useEffect(() => {
    new window.Image().src = following;
  }, [following]);

  // A swipe must not also run the browser's "back" gesture, so only panning a zoomed picture is left to it.
  useEffect(() => {
    const element = dialog.current;
    const area = stage.current;
    if (!element || !area) return;
    const hold = (event: globalThis.TouchEvent) => {
      if (event.touches.length !== 1 || !event.cancelable || pinched()) return;
      const inside = area.contains(event.target as Node);
      if (zoom && inside && touch.current && canPan(area, touch.current, event.touches[0])) return;
      event.preventDefault();
    };
    element.addEventListener("touchmove", hold, { passive: false });
    return () => element.removeEventListener("touchmove", hold);
  }, [zoom]);

  // Keeps the pressed point of the picture in the middle of the screen.
  useLayoutEffect(() => {
    if (!zoom || !stage.current || !picture.current) return;
    const { clientWidth, clientHeight } = stage.current;
    stage.current.scrollTo(zoom.x * zoom.width - clientWidth / 2, zoom.y * picture.current.offsetHeight - clientHeight / 2);
  }, [zoom]);

  function toggleZoom(point?: { clientX: number; clientY: number }) {
    if (zoom || !picture.current) return setZoom(null);
    const box = picture.current.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const scale = Math.min(3.5, Math.max(1.5, picture.current.naturalWidth / box.width));
    setZoom({
      width: box.width * scale,
      x: point ? (point.clientX - box.left) / box.width : 0.5,
      y: point ? (point.clientY - box.top) / box.height : 0.5,
    });
  }

  function show(step: number) {
    if (images.length < 2) return;
    setZoom(null);
    onSelect((index + step + images.length) % images.length);
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(event.key === "ArrowLeft" ? -1 : 1);
  }

  function handleClick(event: MouseEvent) {
    if (loading || drag.current.moved) return;
    if (event.target === picture.current) toggleZoom(event);
    else dialog.current?.close();
  }

  function startDrag({ clientX, clientY }: PointerEvent) {
    drag.current = { x: clientX, y: clientY, moved: false };
  }

  function moveDrag({ pointerType, buttons, clientX, clientY }: PointerEvent) {
    if (!zoom || pointerType !== "mouse" || buttons !== 1) return;
    const { x, y, moved } = drag.current;
    if (!moved && Math.hypot(clientX - x, clientY - y) < 5) return;
    stage.current?.scrollBy(x - clientX, y - clientY);
    drag.current = { x: clientX, y: clientY, moved: true };
  }

  function startTouch({ touches }: TouchEvent) {
    touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
  }

  // Swipes turn pages only while the whole picture is visible; otherwise they pan it.
  function endTouch({ changedTouches }: TouchEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from || zoom || pinched()) return;
    const x = changedTouches[0].clientX - from.x;
    if (Math.abs(x) > 50 && Math.abs(x) > 1.5 * Math.abs(changedTouches[0].clientY - from.y)) show(x > 0 ? -1 : 1);
  }

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label={labels.gallery}
      onClose={onClose}
      onKeyDown={handleKey}
      onTouchStart={startTouch}
      onTouchEnd={endTouch}
    >
      <div className={styles.bar}>
        <span className={styles.title}>{title}</span>
        <button type="button" aria-label={zoom ? labels.zoomOut : labels.zoomIn} disabled={failed} onClick={() => toggleZoom()}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={`M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5.5 5.5M7 10.5h7${zoom ? "" : "M10.5 7v7"}`} />
          </svg>
        </button>
        <button type="button" aria-label={labels.closeImage} onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20" /></svg>
        </button>
      </div>
      <div
        ref={stage}
        className={zoom ? `${styles.stage} ${styles.zoomed}` : styles.stage}
        onClick={handleClick}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
      >
        {loading && (
          <div className={styles.preview}>
            <Image key={path} src={path} alt="" fill sizes={previewSizes} loading="eager" unoptimized={!path.startsWith(publicMediaPath)} />
          </div>
        )}
        {failed ? <p>{labels.imageError}</p> : (
          <Image
            key={path}
            ref={picture}
            src={path}
            alt={alt}
            width={2560}
            height={1440}
            style={zoom ? { width: zoom.width } : undefined}
            draggable={false}
            loading="eager"
            unoptimized
            onLoad={() => setLoadedPath(path)}
            onError={() => setFailedPath(path)}
          />
        )}
      </div>
      <div className={styles.footer}>
        <p aria-live="polite">{alt}</p>
        {images.length > 1 && (
          <div className={styles.pager}>
            <button type="button" aria-label={labels.previousImage} onClick={() => show(-1)}>
              <svg viewBox="0 0 28 16" aria-hidden="true"><path d="M27 8H1.5M8.5 1l-7 7 7 7" /></svg>
            </button>
            <span><b>{twoDigits(index + 1)}</b> / {twoDigits(images.length)}</span>
            <button type="button" aria-label={labels.nextImage} onClick={() => show(1)}>
              <svg viewBox="0 0 28 16" aria-hidden="true"><path d="M1 8h25.5M19.5 1l7 7-7 7" /></svg>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
