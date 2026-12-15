"use client";

import Image from "next/image";
import { Maximize } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { assets } from "@/data/makguksu/assets";
import type { AIReview, AssetId, ImageAsset, Region } from "@/data/makguksu/model";

import { frameBackground, photoFrame, type PhotoRatio } from "./photo-format";
import { PhotoDownload } from "./photo-save";

export interface PhotoPoint { x: number; y: number }

export function usePhotoMenu(open?: (point: PhotoPoint) => void) {
  const press = useRef<{ x: number; y: number; timer: number } | undefined>(undefined);
  const wasHeld = useRef(false);
  const [pressed, setPressed] = useState(false);

  function clear() {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = undefined;
    setPressed(false);
  }
  useEffect(() => () => { if (press.current) window.clearTimeout(press.current.timer); }, []);

  return {
    "data-photo-pressed": pressed || undefined,
    onPointerDown: (event: React.PointerEvent) => {
      wasHeld.current = false;
      if (!open || (event.target as Element).closest(".mobile-hotspot, .mobile-photo-actions")) return;
      clear();
      if (event.button === 2) { setPressed(true); return; }
      if (event.pointerType === "mouse") return;
      const point = { x: event.clientX, y: event.clientY };
      setPressed(true);
      press.current = { ...point, timer: window.setTimeout(() => {
        wasHeld.current = true;
        open(point);
      }, 480) };
    },
    onPointerMove: (event: React.PointerEvent) => {
      if (press.current && Math.hypot(press.current.x - event.clientX, press.current.y - event.clientY) > 10) clear();
    },
    onPointerCancel: clear,
    onPointerUp: clear,
    onPointerLeave: clear,
    onClickCapture: (event: React.MouseEvent) => {
      if (wasHeld.current) { event.preventDefault(); event.stopPropagation(); wasHeld.current = false; }
    },
    onContextMenu: (event: React.MouseEvent) => {
      if (!open || (event.target as Element).closest(".mobile-hotspot, .mobile-photo-actions")) return;
      event.preventDefault();
      if (press.current) window.clearTimeout(press.current.timer);
      if (!wasHeld.current) {
        wasHeld.current = true;
        open({ x: event.clientX, y: event.clientY });
      }
    },
  };
}

export function PhotoStage({ asset, reviews, active, onReview, onOpen, onPhotoMenu, markerLabel, regions = [], photoRatio }: {
  asset: ImageAsset;
  reviews: AIReview[];
  active?: string;
  onReview: (id: string) => void;
  onOpen: () => void;
  onPhotoMenu: (point: PhotoPoint) => void;
  markerLabel?: (review: AIReview) => string;
  regions?: readonly Region[];
  photoRatio?: PhotoRatio;
}) {
  const photoMenu = usePhotoMenu(onPhotoMenu);
  const frame = photoFrame(asset, photoRatio);
  const place = ([x, y, w, h]: Region): Region =>
    [frame.x + x * frame.photoWidth, frame.y + y * frame.photoHeight, w * frame.photoWidth, h * frame.photoHeight];
  const selected = reviews.find((review) => review.id === active);
  const outlines = markerLabel ? reviews : selected ? [selected] : [];

  return (
    <div className="mobile-photo" data-asset={asset.id} style={{ aspectRatio: `${frame.width} / ${frame.height}`, background: photoRatio ? frameBackground : undefined }} {...photoMenu}>
      <button type="button" className="mobile-photo-open" aria-label="이미지를 전체 화면으로 열기" onClick={onOpen}>
        <Image src={asset.src} alt="" fill sizes="430px" priority draggable={false} />
      </button>
      <div className="mobile-photo-actions">
        <PhotoDownload id={asset.id} photoRatio={photoRatio} className="me-icon mobile-photo-control" iconOnly />
        {!markerLabel && <button className="me-icon mobile-photo-control" type="button" aria-label="사진 크게 보기" title="사진 크게 보기" onClick={onOpen}>
          <Maximize size={18} aria-hidden="true" />
        </button>}
      </div>
      {(outlines.length > 0 || regions.length > 0) && <svg className="mobile-lens-outline" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        {outlines.map(({ id, annotation }) => ({ id, region: place(annotation) })).map(({ id, region: [x, y, w, h] }) => <g key={id} data-review={id} className={id === active ? "is-active" : undefined}>
          <rect x={x * 1000} y={y * 1000} width={w * 1000} height={h * 1000}
            rx="10" fill="none" stroke="#251932a0" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <rect x={x * 1000} y={y * 1000} width={w * 1000} height={h * 1000}
            rx="10" fill="none" stroke="#f1e7ff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>)}
        {regions.map(([x, y, w, h], index) => <rect key={index} x={x * 1000} y={y * 1000} width={w * 1000} height={h * 1000}
          rx="12" fill="#e7daff26" stroke="#fff" strokeWidth="2" strokeDasharray="5 3" vectorEffect="non-scaling-stroke" />)}
      </svg>}
      {reviews.map((review, index) => {
        const [x, y, w, h] = place(review.annotation);
        const left = markerLabel ? Math.max(.12, Math.min(.88, x + w * .5)) : x + w * .5;
        const top = markerLabel ? Math.max(left > .78 ? .23 : .085, y) : y + h * .5;
        return <button type="button" key={review.id}
          className={`mobile-hotspot ${markerLabel ? "has-label" : ""} ${review.id === active ? "is-active" : ""}`}
          style={{ left: `${left * 100}%`, top: `${top * 100}%` }}
          aria-label={`${index + 1}. ${review.title}`} aria-pressed={review.id === active} onClick={() => onReview(review.id)}>
          <span>{index + 1}{markerLabel ? ` ${markerLabel(review)}` : ""}</span>
        </button>;
      })}
    </div>
  );
}

export function Thumb({ id, className = "" }: { id: AssetId; className?: string }) {
  return <span className={`mobile-thumb ${className}`}><Image src={assets[id].src} alt="" fill sizes="(min-width: 520px) 200px, 34vw" draggable={false} /></span>;
}
