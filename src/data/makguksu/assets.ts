import type { AssetId, ImageAsset } from "./model";

export const initialPrompt = "메뉴판에 어울리는 비빔 막국수 사진 만들어줘 전문적인 식당 느낌";
export const menuPrompt = "우리 식당은 오이 대신 열무 김치만 들어가";

function asset(id: AssetId, suffix: string, title: string, description: string, details: Partial<ImageAsset> = {}): ImageAsset {
  return {
    id, title, description, src: `/images/makguksu/${id}_${suffix}.png`,
    width: 1448, height: 1086, kind: "generated",
    productionChatModel: id === "S00" ? undefined : id.startsWith("F") ? "GPT-6" : "GPT-5.6",
    ...details,
  };
}

export const assets: Record<AssetId, ImageAsset> = {
  G01: asset("G01", "initial", "최초 생성", "메뉴 사진 초안", { width: 1402, height: 1122, productionPrompt: initialPrompt }),
  G02: asset("G02", "menu_correction", "메뉴 구성 수정", "열무김치로 변경", { width: 1402, height: 1122, productionParentIds: ["G01"], productionPrompt: menuPrompt }),
  G03: asset("G03", "professional", "전문적인 스타일", "촬영 구도와 분위기", { productionParentIds: ["G02"], productionPrompt: "더 전문적으로 보이도록" }),
  G04: asset("G04", "clean_background", "배경 정리", "컵과 반찬 제거", { productionParentIds: ["G03"], productionPrompt: "뒤에 있는 다른 컵이랑 반찬은 지워" }),
  R01: asset("R01", "rejected_texture", "질감 수정 시도 1", "짙은 면과 강한 반사"),
  R02: asset("R02", "rejected_texture", "질감 수정 시도 2", "밝은 나무와 반사광"),
  T01: asset("T01", "natural_texture", "자연스러운 질감", "부드러운 면발과 고명", { width: 1447, height: 1087, productionReferenceIds: ["G04"] }),
  T02: asset("T02", "sharp_texture", "선명한 질감", "또렷한 면과 양념의 결", { productionReferenceIds: ["G04"] }),
  L01: asset("L01", "clean_light", "밝고 깨끗한 조명", "회색 배경과 고른 밝기"),
  L02: asset("L02", "warm_light", "따뜻한 자연광", "나무 배경과 사선으로 드는 빛"),
  S00: asset("S00", "original", "실제 메뉴 사진", "비빔막국수 실물 레퍼런스", { width: 1125, height: 1500, kind: "product-reference" }),
  F01: asset("F01", "natural_warm", "최종 조합 F01", "자연스러운 질감 · 따뜻한 자연광", { productionReferenceIds: ["S00", "T01", "L02"] }),
  F02: asset("F02", "natural_clean", "최종 조합 F02", "자연스러운 질감 · 밝고 균일한 조명", { productionParentIds: ["F01"] }),
  F03: asset("F03", "sharp_clean", "최종 조합 F03", "선명한 질감 · 밝고 균일한 조명", { productionParentIds: ["F02"] }),
  F04: asset("F04", "sharp_warm", "최종 조합 F04", "선명한 질감 · 따뜻한 자연광", { productionParentIds: ["F01"] }),
};
