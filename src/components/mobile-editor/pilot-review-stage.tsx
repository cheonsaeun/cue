"use client";

import { useEffect, useState } from "react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import type { AIReview, AssetId } from "@/data/makguksu/model";
import { photoFrame } from "./photo-format";
import { PhotoStage } from "./mobile-canvas";

function category(asset: AssetId, review: AIReview) {
  if (asset === "G03") return "배경";
  if (asset === "F01" || asset === "F02") return "선명도";
  if (review.category === "menu-accuracy") return "구성";
  if (review.category === "visual-realism") return "질감";
  if (review.category === "composition") return "구도";
  return "조명";
}

export function PilotReviewStage({ visited, onVisited, busy, renderFeedback, ...stage }: Omit<ComponentProps<typeof PhotoStage>, "markerLabel"> & {
  visited: boolean;
  onVisited: () => void;
  busy: boolean;
  renderFeedback: (loading: boolean) => ReactNode;
}) {
  const { asset, reviews } = stage;
  const frame = photoFrame(asset, stage.photoRatio);
  const [shown, setShown] = useState(visited ? reviews.length : 0);
  const loading = shown < reviews.length;

  useEffect(() => {
    if (!loading) {
      if (!visited) onVisited();
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(reviews.length);
      return;
    }
    const timer = window.setTimeout(() => setShown(shown + 1), shown ? 430 : 300);
    return () => window.clearTimeout(timer);
  }, [onVisited, loading, visited, shown, reviews.length]);

  return <>
    <section className="me-stage me-pilot-stage" aria-label="이미지 캔버스" style={{ "--photo-ratio": frame.width / frame.height } as CSSProperties}>
      <PhotoStage {...stage} reviews={reviews.slice(0, shown)} markerLabel={(review) => category(asset.id, review)} />
      {busy && <div className="me-stage-busy" role="status"><span />이미지 준비 중</div>}
    </section>
    {renderFeedback(loading)}
  </>;
}
