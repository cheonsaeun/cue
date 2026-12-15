"use client";

import Image from "next/image";
import { ChevronRight, Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { Lighting } from "@/data/makguksu/model";

const directions = [
  {
    mode: "clean",
    label: "밝고 정갈하게",
    description: "고른 빛으로 재료가 또렷하게 보여요.",
    photos: [
      { id: 17597413, slug: "meal-in-bowl", alt: "밝은 배경과 고른 빛 아래의 면 요리" },
      { id: 10165873, slug: "cooked-pasta-with-meat-on-white-ceramic-plate", alt: "부드러운 빛이 비치는 흰 접시와 파스타" },
      { id: 3743537, slug: "a-bowl-of-garden-salad-on-a-white-surface", alt: "흰 배경 위에서 재료가 선명하게 보이는 샐러드" },
      { id: 16569552, slug: "pasta-and-rice", alt: "옅은 회색 배경 위에 정갈하게 놓인 한 그릇 요리" },
    ],
  },
  {
    mode: "warm",
    label: "따뜻한 자연광",
    description: "따뜻한 빛과 그림자로 아늑한 느낌을 더해요.",
    photos: [
      { id: 22468831, slug: "ready-to-eat-pasta-on-a-wooden-table", alt: "따뜻한 햇빛 아래 나무 식탁 위의 파스타" },
      { id: 4223916, slug: "meal-in-bowl-in-sunlight-and-shadow", alt: "사선으로 들어오는 햇빛과 그림자 사이의 면 요리" },
      { id: 34326230, slug: "delicious-chicken-noodle-soup-in-natural-light", alt: "따뜻한 자연광이 닿은 나무 식탁과 국수", position: "center 65%" },
      { id: 370015, slug: "vegetable-dish-on-table-top", alt: "창에서 들어오는 빛이 비치는 식탁과 샐러드", position: "center 65%" },
    ],
  },
] as const;

const unavailable = ["부드러운 확산광", "선명한 측면광", "어두운 무드", "차가운 스튜디오광"];

type LightingPhoto = (typeof directions)[number]["photos"][number];

function LightingMosaic({ photos, compact = false }: { photos: readonly LightingPhoto[]; compact?: boolean }) {
  return <span className={`me-light-library-mosaic${compact ? " is-compact" : ""}`}>
    {photos.map((photo) => <span key={photo.id}>
      <Image src={`/images/lighting-references/${photo.id}.jpg`} fill
        sizes={compact ? "21px" : "(min-width: 430px) 96px, 23vw"} alt={compact ? "" : photo.alt}
        style={{ objectPosition: "position" in photo ? photo.position : undefined }} />
    </span>)}
  </span>;
}

export function LightingSelectionPreview({ lighting, onOpen }: { lighting: Lighting; onOpen: () => void }) {
  const direction = directions.find(({ mode }) => mode === lighting);
  if (!direction) return null;

  return <button type="button" className="me-light-selection" aria-label={`${direction.label} 변경`} onClick={onOpen}>
    <LightingMosaic photos={direction.photos} compact />
    <span>{direction.label}</span>
    <ChevronRight size={16} aria-hidden="true" />
  </button>;
}

export function LightingLibrary({ lighting, ready, onSearchComplete, onConfirm }: {
  lighting?: Lighting;
  ready: boolean;
  onSearchComplete: () => void;
  onConfirm: (value: Lighting) => void;
}) {
  const [selection, setSelection] = useState(lighting);

  useEffect(() => {
    if (ready) return;
    const timeout = window.setTimeout(onSearchComplete, 1450);
    return () => window.clearTimeout(timeout);
  }, [ready, onSearchComplete]);

  if (!ready) return <div className="me-light-library me-light-search" role="status">
    <div className="me-light-search-window" aria-hidden="true">
      <div className="me-light-search-field"><Search size={15} /><span /></div>
      <div className="me-light-search-results">
        {Array.from({ length: 3 }, (_, index) => <div key={index}>
          <span className="me-light-search-thumb" />
          <span className="me-light-search-lines"><i /><i /></span>
        </div>)}
      </div>
    </div>
    <p>추천 조명 찾는 중</p>
  </div>;

  return <form className="me-light-library" onSubmit={(event) => {
    event.preventDefault();
    if (selection) onConfirm(selection);
  }}>
    <p className="me-copy">실제 음식 사진으로 조명 차이를 비교해 보세요.</p>
    <fieldset className="me-light-library-options">
      <legend className="me-sr-only">조명과 분위기 옵션</legend>
      {directions.map(({ mode, label, description, photos }) => (
        <label className="me-light-library-card" key={mode}>
          <LightingMosaic photos={photos} />
          <div className="me-light-library-label">
            <input type="radio" name="lighting-reference" aria-label={label} aria-describedby={`light-ref-${mode}`}
              checked={selection === mode} onChange={() => setSelection(mode)} />
            <div><strong>{label}</strong><p id={`light-ref-${mode}`}>{description}</p></div>
          </div>
        </label>
      ))}
      {unavailable.map((label) => (
        <label className="me-light-library-card is-unavailable" key={label}>
          <span className="me-light-library-placeholder" aria-hidden="true" />
          <div className="me-light-library-label">
            <input type="radio" name="lighting-reference" aria-label={label} disabled />
            <strong>{label}</strong>
          </div>
        </label>
      ))}
    </fieldset>
    <details className="me-light-library-sources">
      <summary>참고 사진 출처</summary>
      {directions.map(({ mode, label, photos }) => <ul key={mode} aria-label={label}>
        {photos.map(({ id, slug, alt }) => <li key={id}><a href={`https://www.pexels.com/photo/${slug}-${id}/`} target="_blank" rel="noreferrer">{alt}</a></li>)}
      </ul>)}
    </details>
    <footer className="me-light-library-confirm">
      <button className="me-action me-primary" type="submit" disabled={!selection}>이 조명으로 선택하기</button>
    </footer>
  </form>;
}
