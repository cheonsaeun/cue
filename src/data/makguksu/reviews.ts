import type { AIReview, AssetId, Region, ReviewAction, ReviewCategory } from "./model";

export const categoryLabel: Record<ReviewCategory, string> = {
  "menu-accuracy": "메뉴 구성",
  "visual-realism": "질감",
  composition: "구도",
  "creative-direction": "조명 · 스타일",
};

const review = (
  assetId: AssetId, slug: string, category: ReviewCategory, title: string,
  description: string, annotation: Region, action?: ReviewAction,
  priority: AIReview["priority"] = "recommended",
): AIReview => ({ id: `${assetId}-${slug}`, assetId, category, priority, title, description, annotation, action });

export const reviews: Record<AssetId, AIReview[]> = {
  G01: [
    review("G01", "toppings", "menu-accuracy", "실제 메뉴의 고명을 확인해 주세요", "오이와 김가루가 보여요. 식당에서 실제로 사용하는 고명을 알려주세요.", [.18, .19, .65, .49], "confirm-menu", "needs-confirmation"),
  ],
  G02: [
    review("G02", "rim", "composition", "그릇이 프레임에 잘려요", "그릇 가장자리가 사진 양쪽에서 잘려 있어요. 여백을 두면 한 그릇의 구성이 잘 보여요.", [.002, .33, .23, .49], "professional"),
    review("G02", "style", "creative-direction", "메뉴판에 어울리는 정갈한 분위기", "음식이 돋보이도록 촬영 분위기를 조금 더 전문적으로 정돈할 수 있어요.", [.02, .02, .27, .25], "professional", "optional"),
  ],
  G03: [
    review("G03", "sides", "composition", "뒤쪽 반찬이 시선을 나눠요", "오른쪽 위의 붉은 반찬이 양념과 비슷한 색이라 시선이 분산돼요. 배경 소품을 정리해 음식에 집중할 수 있어요.", [.73, .01, .26, .23], "cleanup"),
    review("G03", "cup", "composition", "왼쪽 위에 컵이 보여요", "뒤쪽 컵을 빼면 그릇 주변 여백이 단순해져요.", [.01, .01, .25, .24], "cleanup"),
  ],
  G04: [
    review("G04", "noodles", "visual-realism", "면발이 가지런하게 겹쳐 보여요", "그릇 앞쪽의 면이 비슷한 굵기와 방향으로 겹쳐 있어요. 면의 결이 조금 덜 일정한 표현을 살펴볼 수 있어요.", [.19, .61, .57, .23], "texture"),
    review("G04", "sauce", "visual-realism", "양념과 참깨가 또렷하게 보여요", "왼쪽 양념의 밝은 반사와 참깨가 함께 도드라져요. 반사가 부드럽고 양념의 결이 덜 강조된 표현을 비교해 보세요.", [.22, .33, .28, .35], "texture"),
    review("G04", "kimchi", "visual-realism", "열무김치의 결이 강하게 보여요", "오른쪽 고명에 잎의 어두운 결과 줄기의 밝은 가장자리가 선명해요. 질감 대안에서 고명의 표현도 함께 살펴보세요.", [.49, .27, .28, .37], "texture"),
    review("G04", "light", "creative-direction", "빛의 분위기를 바꿔볼 수 있어요", "어두운 배경 덕분에 그릇이 또렷해요. 밝고 고른 빛과 따뜻한 사선광이 주는 분위기를 비교해 보세요.", [.04, .05, .25, .23], "lighting", "optional"),
  ],
  R01: [review("R01", "sauce", "visual-realism", "면과 양념이 짙고 젖어 보여요", "앞쪽 면이 짙고, 그릇 안쪽에 자잘한 반사가 남아요. 배경을 정리한 버전으로 돌아가 질감 대안을 비교할 수 있어요.", [.24, .38, .58, .49])],
  R02: [review("R02", "glares", "creative-direction", "나무 상판과 반사광도 바뀌었어요", "질감 변화와 함께 밝은 나무 상판과 그릇 윗부분의 강한 반사가 생겼어요. 질감만 비교하려면 배경 정리 버전으로 돌아가 보세요.", [.02, .01, .96, .25])],
  T01: [review("T01", "noodles", "visual-realism", "면과 양념이 부드럽게 이어져요", "앞쪽 면발의 가장자리가 비교적 부드러워요. 이 방향이 원하는 메뉴 사진의 질감에 가까운지 확인해 보세요.", [.21, .57, .59, .27])],
  T02: [review("T02", "toppings", "visual-realism", "고명과 양념의 경계가 또렷해요", "양념의 결, 참깨, 열무 줄기가 선명하게 드러나요. 메뉴판 크기로 줄였을 때도 디테일이 적절한지 살펴보세요.", [.32, .28, .47, .39])],
  L01: [review("L01", "light", "creative-direction", "밝은 회색 배경과 고른 조명", "배경과 그릇 가장자리가 밝아져 전체 윤곽을 읽기 쉬워요.", [.02, .03, .29, .29], undefined, "optional")],
  L02: [review("L02", "light", "creative-direction", "나무 상판 위로 따뜻한 빛이 들어와요", "왼쪽 위 사선광과 나무 상판이 따뜻한 분위기를 만들어요. 조명과 함께 배경 소재도 달라졌어요.", [.01, .01, .30, .25], undefined, "optional")],
  S00: [review("S00", "ingredients", "menu-accuracy", "실제 메뉴의 재료와 배치를 확인해 주세요", "메밀면 위로 붉은 양념, 열무김치, 반쪽 달걀이 나뉘어 보여요. 화면에서 제공량과 그릇도 함께 확인할 수 있어요.", [.23, .17, .65, .64], undefined, "needs-confirmation")],
  F01: [review("F01", "ingredients", "menu-accuracy", "실제 제공 구성과 그릇을 확인해 주세요", "면 위에 양념과 열무김치, 달걀이 나뉘어 있어요. 실제 사진과 비교해 재료와 제공량, 금속 그릇의 사용이 적절한지 확인해 주세요.", [.20, .17, .61, .67], undefined, "needs-confirmation")],
  F02: [review("F02", "setting", "creative-direction", "회색 배경과 고른 빛", "부드럽고 균일한 빛 아래 그릇의 윤곽이 분명해요. 실제 메뉴와 비교해 재료와 제공량도 확인해 주세요.", [.02, .02, .25, .26], undefined, "optional")],
  F03: [review("F03", "observed-light", "creative-direction", "밝고 고른 빛에서 양념의 결이 보여요", "회색 배경과 균일한 밝기 아래 양념과 열무김치의 디테일이 또렷해요. 실제 사진과도 비교해 보세요.", [.23, .15, .49, .55], undefined, "optional")],
  F04: [review("F04", "observed-light", "creative-direction", "따뜻한 사선광이 그릇에 닿아요", "왼쪽 위의 빛줄기와 그릇 안쪽의 금빛 반사가 보여요. 실제 사진과 비교해 제공량과 재료 배치를 확인해 주세요.", [.02, .02, .36, .26], undefined, "optional")],
};
