import { initialPrompt, menuPrompt } from "./assets";
import type { AssetId } from "./model";
import { mockProvider, waitForMock } from "@/lib/ai/mock-provider";

const prompts = [
  initialPrompt,
  menuPrompt,
  "김도 빼주고, 그릇 잘리지 않게 해. 더 전문적인 분위기로.",
  "뒤에 있는 컵이랑 반찬 지워",
  "질감이 AI스럽게 됐어. 더 현실적으로 해줘",
  "전문적인 느낌은 유지하되, 면이나 소스, 김치 표현같은 질감만 현실적으로",
  "더 선명한 질감으로",
  "조명을 더 밝고 깨끗한 느낌으로",
  "조명을 더 따뜻하고 자연광 느낌으로",
] as const;

const outputs: readonly (readonly AssetId[])[] = [
  ["G01"], ["G02"], ["G03"], ["G04"], ["R01", "R02"], ["T01"], ["T02"], ["L01"], ["L02"],
];
const sharpenPrompt = "조금만 더 선명한 느낌으로 보정해줘.";
const finalPrompt = [
  "직접 찍은 막국수 사진을 첨부했어. 실제 메뉴 사진에서 각 재료의 형태와 질감을 참고해줘.",
  "전문적인 촬영 구도와 어두운 배경은 유지하고, 조명은 따뜻한 자연광 느낌으로 해줘.",
].join("\n");

const thoughts: readonly string[] = [
  "메뉴판에 넣을 비빔막국수 사진이 필요해. 입력창을 눌러서 전문적인 식당 사진 느낌으로 부탁해 보자.",
  "우리 가게 막국수엔 오이가 안 들어가는데. 오이 대신 열무김치만 들어간다고 알려줘야겠다.",
  "열무김치는 잘 들어갔네. 김도 빼고, 그릇이 다 보이게 해서 제대로 찍은 메뉴 사진처럼 다듬어 보자.",
  "이제 그릇은 잘 보이네. 뒤에 있는 컵이랑 반찬을 빼면 막국수에 더 눈이 갈 것 같아.",
  "배경은 깔끔해졌는데 면이랑 양념이 조금 인위적으로 보여. 질감을 더 현실적으로 바꿔 달라고 해보자.",
  "둘 다 맘에 안 드네… 그 전에 만들어준 이미지를 저장해서 다시 첨부하고, 질감만 바꿔 달라고 해보자.",
  "이번 질감은 자연스럽네. 면발이랑 김치의 결이 조금 더 선명하면 어떨까?",
  "이전 질감이 더 좋았던 것 같아. 더 선명하게 바꾸기 전 버전 이미지를 저장해서 다시 첨부해야겠다.",
  "조명이 너무 차가워 보이네. 사진은 그대로 두고 빛만 따뜻한 자연광처럼 바꿔 달라고 해보자.",
  "질감이 계속 아쉽네. 실제 메뉴 사진을 카메라로 찍어서 참고용으로 첨부해 보자. 따뜻한 자연광은 살리고, 배경은 전처럼 어둡게 해 달라고 해야겠다.",
  "따뜻한 빛도 좋고 재료도 실제 메뉴처럼 보여. 면발이랑 고명만 조금 더 선명하게 마무리해 볼까?",
];

type AttachmentStep = { asset: AssetId; source: "saved" | "reference" };

const attachmentSteps: Partial<Record<number, AttachmentStep>> = {
  5: { asset: "G04", source: "saved" },
  7: { asset: "T01", source: "saved" },
  9: { asset: "S00", source: "reference" },
};

export function chatThought(step: number) {
  return thoughts[step];
}

export function chatAttachmentStep(step: number) {
  return attachmentSteps[step];
}

export function chatGallery(step: number, saved: readonly AssetId[]) {
  const setup = chatAttachmentStep(step);
  return setup && (setup.source === "reference" || saved.includes(setup.asset)) ? [setup.asset] : [];
}

export function chatPrompt(step: number, last: AssetId | undefined, attachments: readonly AssetId[], saved: readonly AssetId[]) {
  const setup = chatAttachmentStep(step);
  if (setup) {
    if (attachments.length !== 1 || attachments[0] !== setup.asset) return "";
    if (setup.source === "saved" && !saved.includes(setup.asset)) return "";
  } else if (attachments.length) {
    return "";
  }

  if (step < prompts.length) return prompts[step];
  if (step === 9) return finalPrompt;
  return step === 10 && last === "F01" ? sharpenPrompt : "";
}

export async function chatImages(step: number, last: AssetId | undefined, prompt: string, attachments: readonly AssetId[], saved: readonly AssetId[]) {
  if (!prompt || prompt !== chatPrompt(step, last, attachments, saved)) return null;
  if (step < outputs.length) return waitForMock(outputs[step]);
  if (step === 9) {
    const result = await mockProvider.compose({ texture: "natural", lighting: "warm", product: "S00" });
    return [result.assetId];
  }
  if (last === "F01") {
    const result = await mockProvider.refine(last, { feedback: ["final-sharpen"], notes: [] });
    return result ? [result.assetId] : null;
  }
  return null;
}
