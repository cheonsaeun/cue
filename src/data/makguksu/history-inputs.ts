import { initialPrompt } from "./assets";
import type { AssetId, ImageVersion } from "./model";

type HistoryInputKind = "요청" | "AI 피드백" | "직접 추가한 피드백" | "수정 영역" | "참고 사진" | "이어받은 참고 사진";
export type HistoryInput = {
  id: string;
  kind: HistoryInputKind;
  text: string;
  photo?: AssetId;
  fromDemo?: boolean;
};

const demoTransitions: Record<string, string[]> = {
  "G01:G02": ["오이 대신 열무김치를 사용하는 메뉴 구성"],
  "G02:G03": ["더 정갈하고 전문적인 촬영 분위기"],
  "G03:G04": ["왼쪽 위 컵 제거", "오른쪽 위 반찬 제거"],
  "G04:F01": ["실제 메뉴 사진을 참고한 질감", "따뜻한 자연광 분위기"],
  "G04:F02": ["실제 메뉴 사진을 참고한 질감", "밝고 정갈한 분위기"],
  "F01:F04": ["음식이 더 선명하게 보이도록 보정"],
  "F02:F03": ["음식이 더 선명하게 보이도록 보정"],
};

export function historyInputsFor(version: ImageVersion, parents: readonly ImageVersion[]): HistoryInput[] {
  const inputs: HistoryInput[] = [];
  const { request } = version;
  const prompt = request?.prompt?.trim();
  if (prompt) inputs.push({ id: "prompt", kind: "요청", text: prompt });

  const feedback = request?.feedback?.filter((text) => text.trim());
  feedback?.forEach((text, index) => inputs.push({ id: `feedback-${index}`, kind: "AI 피드백", text }));
  const notes = request?.notes?.filter((text) => text.trim());
  notes?.forEach((text, index) => inputs.push({ id: `note-${index}`, kind: "직접 추가한 피드백", text }));

  if (request?.regions?.length) inputs.push({ id: "regions", kind: "수정 영역", text: `사진에서 지정한 영역 ${request.regions.length}개` });

  const isSeededExample = version.id === version.assetId;
  if ((!prompt && !feedback?.length) || isSeededExample) {
    if (!prompt && version.assetId === "G01" && !parents.length) {
      inputs.push({ id: "demo-prompt", kind: "요청", text: initialPrompt, fromDemo: true });
    }
    if (!feedback?.length && parents.length === 1) {
      const demo = demoTransitions[`${parents[0].assetId}:${version.assetId}`] ?? [];
      demo.forEach((text, index) => inputs.push({ id: `demo-feedback-${index}`, kind: "AI 피드백", text, fromDemo: true }));
    }
  }

  const references = new Set([...(version.referenceAssetIds ?? []), ...(request?.referenceAssetId ? [request.referenceAssetId] : [])]);
  const inherited = new Map(parents.flatMap((parent) => (parent.referenceAssetIds ?? []).map((photo) => [photo, parent] as const)));
  const carriesPhoto = parents.some((parent) =>
    (parent.assetId === "F01" && version.assetId === "F04") || (parent.assetId === "F02" && version.assetId === "F03"));
  if (carriesPhoto && inherited.has("S00")) references.add("S00");
  for (const photo of references) {
    const inheritedPhoto = request?.referenceAssetId !== photo && inherited.has(photo) && !request?.referenceParts?.length;
    const inheritedRequest = inherited.get(photo)?.request;
    const parts = inheritedPhoto ? inheritedRequest?.referenceParts : request?.referenceParts;
    inputs.push({
      id: `ref-${photo}`,
      kind: inheritedPhoto ? "이어받은 참고 사진" : "참고 사진",
      text: parts?.length
        ? parts.join(" · ")
        : photo === "S00" ? "실제 메뉴 사진" : "수정에 참고한 이미지",
      photo,
    });
  }
  return inputs.map((input) => ({ ...input, id: `${version.id}-${input.id}` }));
}
