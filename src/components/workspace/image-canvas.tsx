"use client";

import Image from "next/image";
import { Crosshair, Focus, ImagePlus, Minus, Plus, ScanLine, Sparkles } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { AIReview, ImageAsset } from "@/data/makguksu/model";
import { initialPrompt } from "@/data/makguksu/assets";

interface CanvasProps {
  asset?: ImageAsset;
  reviews: AIReview[];
  active?: string;
  onReview: (id: string) => void;
  onExample: (prompt: string) => void;
  preview: boolean;
  busy: boolean;
}

export function ImageCanvas({ asset, reviews, active, onReview, onExample, preview, busy }: CanvasProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [annotate, setAnnotate] = useState(true);
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setBounds({ width: contentRect.width, height: contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (!active) return;
    document.getElementById(`review-pin-${active}`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active, zoom]);

  const scale = asset ? Math.min((bounds.width - 52) / asset.width, (bounds.height - 48) / asset.height) * zoom : 0;
  return (
    <section className="image-stage" aria-label="이미지 캔버스">
      <div className="stage-header">
        <span><ScanLine size={15} /> {preview ? "대안 미리보기" : "이미지 캔버스"}{asset && <small>{asset.id}</small>}</span>
        <div className="stage-actions">
          <button type="button" className={annotate ? "tool-on" : ""} aria-pressed={annotate} onClick={() => setAnnotate(!annotate)} title="Annotation 표시 전환"><Crosshair size={15} /> 주석</button>
          <span className="stage-divider" />
          <button type="button" onClick={() => setZoom((value) => Math.max(0.5, value - 0.25))} disabled={zoom <= 0.5} aria-label="축소"><Minus size={14} /></button>
          <button type="button" onClick={() => setZoom(1)} title="화면에 맞춤">{Math.round(zoom * 100)}%</button>
          <button type="button" onClick={() => setZoom((value) => Math.min(2, value + 0.25))} disabled={zoom >= 2} aria-label="확대"><Plus size={14} /></button>
          <button type="button" onClick={() => setZoom(1)} aria-label="화면에 맞춤"><Focus size={15} /></button>
        </div>
      </div>
      <div className="stage-viewport" ref={viewport}>
        {asset && scale > 0 ? (
          <div className="image-centering">
            <div className="canvas-photo" style={{ width: Math.round(asset.width * scale), height: Math.round(asset.height * scale) }}>
              <Image src={asset.src} alt={asset.title} fill sizes="(min-width: 1400px) 820px, 62vw" priority draggable={false} />
              {annotate && !preview && (
                <>
                  <svg className="annotation-layer" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
                    {reviews.map(({ id, annotation: [x, y, width, height] }) => (
                      <rect key={id} x={x * 1000} y={y * 1000} width={width * 1000} height={height * 1000}
                        vectorEffect="non-scaling-stroke" className={id === active ? "selected-region" : "review-region"} />
                    ))}
                  </svg>
                  {reviews.map(({ id, title, annotation: [x, y] }, index) => (
                    <button key={id} id={`review-pin-${id}`} type="button" className={`review-pin ${id === active ? "selected" : ""}`}
                      style={{ left: `${x * 100}%`, top: `${y * 100}%` }} aria-label={title}
                      aria-pressed={id === active} title={title} onClick={() => onReview(id)}>{index + 1}</button>
                  ))}
                </>
              )}
            </div>
          </div>
        ) : !asset && (
          <div className="empty-canvas">
            <div className="empty-icon"><ImagePlus size={28} strokeWidth={1.4} /></div>
            <h2>무엇을 만들어 볼까요?</h2>
            <p>어떤 메뉴이며 어디에 사용할 사진인지 알려주세요.</p>
            <button type="button" onClick={() => onExample(initialPrompt)}><Sparkles size={15} /> 예시 요청 사용</button>
          </div>
        )}
        {busy && <div className="canvas-busy" role="status"><span /> 이미지 준비 중</div>}
      </div>
      <div className="stage-footer">
        <span>{asset ? (preview ? "아직 작업 기록에 추가되지 않았어요" : asset.title) : "선택된 이미지 없음"}</span>
        {asset && <span>{asset.width} × {asset.height} <i /> PNG</span>}
      </div>
    </section>
  );
}
