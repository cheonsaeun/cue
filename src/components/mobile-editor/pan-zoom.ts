"use client";

import { useRef, useState } from "react";
import type { PointerEvent } from "react";

type Point = { x: number; y: number };
export type ViewTransform = Point & { scale: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export function usePanZoom({ initialScale, minScale, maxScale, panAtMinimum = true, onSwipe, onSwipeDrag }: {
  initialScale: number; minScale: number; maxScale: number; panAtMinimum?: boolean;
  onSwipe?: (direction: -1 | 1) => void;
  onSwipeDrag?: (offset: number | null) => void;
}) {
  const [view, setView] = useState<ViewTransform>({ x: 0, y: 0, scale: initialScale });
  const current = useRef(view);
  const pointers = useRef(new Map<number, Point>());
  const origins = useRef(new Map<number, Point>());
  const dragged = useRef(false);
  const usedPinch = useRef(false);

  function update(next: ViewTransform) {
    current.current = next;
    setView(next);
  }

  function zoomBy(multiplier: number) {
    const previous = current.current;
    const scale = Math.max(minScale, Math.min(maxScale, previous.scale * multiplier));
    update(!panAtMinimum && scale === minScale ? { x: 0, y: 0, scale } : { ...previous, scale });
  }

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button > 0) return;
      const point = { x: event.clientX, y: event.clientY };
      if (!pointers.current.size) {
        dragged.current = false;
        usedPinch.current = false;
      } else {
        usedPinch.current = true;
        onSwipeDrag?.(0);
      }
      pointers.current.set(event.pointerId, point);
      origins.current.set(event.pointerId, point);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const point = pointers.current.get(event.pointerId);
      const origin = origins.current.get(event.pointerId);
      if (!point || !origin) return;
      const next = { x: event.clientX, y: event.clientY };
      const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
      if (!dragged.current && !other && distance(origin, next) < 5) return;
      dragged.current = true;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
      pointers.current.set(event.pointerId, next);
      const previous = current.current;
      if (other) {
        const previousDistance = distance(point, other);
        if (!previousDistance) return;
        const scale = Math.max(minScale, Math.min(maxScale, previous.scale * distance(next, other) / previousDistance));
        if (!panAtMinimum && scale === minScale) { update({ scale, x: 0, y: 0 }); return; }
        const before = midpoint(point, other);
        const after = midpoint(next, other);
        const box = event.currentTarget.getBoundingClientRect();
        const center = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        const ratio = scale / previous.scale;
        update({ scale,
          x: after.x - center.x - (before.x - center.x - previous.x) * ratio,
          y: after.y - center.y - (before.y - center.y - previous.y) * ratio,
        });
      } else if (panAtMinimum || previous.scale > minScale) {
        update({ ...previous, x: previous.x + next.x - point.x, y: previous.y + next.y - point.y });
      } else if (!usedPinch.current) {
        const dx = next.x - origin.x;
        const dy = next.y - origin.y;
        onSwipeDrag?.(Math.abs(dx) > Math.abs(dy) * 1.4 ? dx : 0);
      }
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const origin = origins.current.get(event.pointerId);
      pointers.current.delete(event.pointerId);
      origins.current.delete(event.pointerId);
      if (!onSwipe || !origin || usedPinch.current || current.current.scale !== minScale) return;
      const dx = event.clientX - origin.x;
      const dy = event.clientY - origin.y;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) onSwipe(dx < 0 ? 1 : -1);
      else onSwipeDrag?.(null);
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      pointers.current.delete(event.pointerId);
      origins.current.delete(event.pointerId);
      if (!pointers.current.size && !usedPinch.current) onSwipeDrag?.(null);
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        pointers.current.delete(event.pointerId);
        origins.current.delete(event.pointerId);
      }
    },
    onClickCapture(event: React.MouseEvent) {
      if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false; }
    },
  };

  return { view, handlers, zoomBy, reset: (scale: number) => update({ scale, x: 0, y: 0 }) };
}
