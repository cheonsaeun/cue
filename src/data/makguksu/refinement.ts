import type { AssetId, Lighting } from "./model";
import { reviews } from "./reviews";

export const foodReferenceParts = ["면발 표현", "소스 표현", "계란 표현", "야채 표현"] as const;
export const referenceParts = ["촬영 구도·각도", "촬영 조명·분위기", "그릇 종류", "주변 배경", ...foodReferenceParts] as const;
export type ReferencePart = (typeof referenceParts)[number];

export interface Refinement {
  feedback: string[];
  notes: string[];
  lighting?: Lighting;
  referenceParts?: ReferencePart[];
  referenceAssetId?: "S00";
}

export function canUseFoodReference(parts: readonly ReferencePart[]) {
  return parts.length === foodReferenceParts.length && foodReferenceParts.every((part) => parts.includes(part));
}

export function feedbackFor(id: AssetId) {
  if (id === "G03") return [reviews.G03[1], reviews.G03[0]];
  return reviews[id];
}

export function reviewNumber(id: AssetId, index: number) {
  return id === "G02" ? index + 2 : index + 1;
}
