import type { ImageAsset } from "@/data/makguksu/model";

const photoRatios = {
  "1:1": [1, 1],
  "4:3": [4, 3],
  "3:4": [3, 4],
  "16:9": [16, 9],
} as const;

export type PhotoRatio = keyof typeof photoRatios;
export const frameBackground = "#ffffff";

export function photoFrame(asset: ImageAsset, ratio?: PhotoRatio) {
  if (!ratio) return { width: asset.width, height: asset.height, x: 0, y: 0, photoWidth: 1, photoHeight: 1 };

  const [rw, rh] = photoRatios[ratio];
  const units = Math.ceil(Math.max(asset.width / rw, asset.height / rh));
  const width = rw * units;
  const height = rh * units;
  const scale = Math.min(width / asset.width, height / asset.height);
  const photoWidth = asset.width * scale / width;
  const photoHeight = asset.height * scale / height;
  return { width, height, x: (1 - photoWidth) / 2, y: (1 - photoHeight) / 2, photoWidth, photoHeight };
}
