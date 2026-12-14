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
  "직접 찍은 막국수 사진을 첫번째로 첨부했어. 실제 사진에서 각 재료의 형태와 질감 표현을 참고해줘.",
  "두 번째 이미지에서는 전문적인 촬영 구도와 배경을 유지해줘.",
  "세 번째 이미지에서는 따뜻한 자연광 분위기만 가져와줘.",
].join("\n");

const thoughts: readonly string[] = [
  "메뉴판에 넣을 비빔막국수 사진이 필요해. 입력창을 눌러서 전문적인 식당 사진 느낌으로 부탁해 보자.",
  "우리 가게 막국수엔 오이가 안 들어가는데. 오이 대신 열무김치만 들어간다고 알려줘야겠다.",
  "열무김치는 들어갔네. 김은 빼고, 그릇이 다 보이게 해서 제대로 찍은 메뉴 사진처럼 다듬어 보자.",
  "이제 그릇은 잘 보이네. 뒤에 있는 컵이랑 반찬을 빼면 막국수에 더 눈이 갈 것 같아.",
  "배경은 깔끔해졌는데 면이랑 양념이 조금 인위적으로 보여. 질감을 더 현실적으로 바꿔 달라고 해보자.",
  "둘 다 맘에 안드네… 직전 이미지를 저장해서 다시 첨부해주고 더 자세히 요청해보자",
  "이번 질감은 자연스럽네. 면발이랑 김치의 결이 조금 더 선명하면 어떨까?",
  "이전 질감이 더 좋았던 것 같아. 직전 이미지를 다시 줘야겠다.",
  "조명이 너무 차가워 보이네. 직전 이미지를 다시 줘야겠다.",
  "질감이 계속 아쉽네. 메뉴 사진을 한 번 찍어서 참고용으로 줘야겠어. 조명은 자연광 느낌으로 가지만, 배경은 전처럼 검은 느낌이 깔끔할 것 같네",
  "따뜻한 빛도 좋고 재료도 실제 메뉴처럼 보여. 면발이랑 고명만 조금 더 선명하게 마무리해 볼까?",
  "이 정도면 메뉴판에 써도 되겠다. 마지막 사진을 저장해 둬야지.",
];

type AttachmentStep = {
  required: readonly AssetId[];
  mustSave?: AssetId;
};

const attachmentSteps: Partial<Record<number, AttachmentStep>> = {
  5: { required: ["G04"], mustSave: "G04" },
  7: { required: ["T01"] },
  8: { required: ["T01"] },
  9: { required: ["S00", "T01", "L02"] },
};

export function chatThought(step: number) {
  return thoughts[step];
}

export function chatGallery(step: number, saved: readonly AssetId[]) {
  const setup = attachmentSteps[step];
  if (!setup || (setup.mustSave && !saved.includes(setup.mustSave))) return [];
  return setup.required.filter((id) => id !== "S00").reverse();
}

export function chatPrompt(step: number, last: AssetId | undefined, attachments: readonly AssetId[], saved: readonly AssetId[]) {
  const setup = attachmentSteps[step];
  if (setup && (
    (setup.mustSave && !saved.includes(setup.mustSave))
    || attachments.length !== setup.required.length
    || setup.required.some((id, index) => id !== attachments[index])
  )) return "";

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
