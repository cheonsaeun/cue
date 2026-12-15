export type AssetId =
  | "G01" | "G02" | "G03" | "G04" | "R01" | "R02"
  | "T01" | "T02" | "L01" | "L02" | "S00" | "F01" | "F02" | "F03" | "F04";

export type Texture = "natural" | "sharp";
export type Lighting = "clean" | "warm";
export type AlternativeGroup = "texture" | "lighting";

export interface ImageAsset {
  id: AssetId;
  src: string;
  title: string;
  description: string;
  width: number;
  height: number;
  kind: "generated" | "product-reference";
  productionParentIds?: AssetId[];
  productionReferenceIds?: AssetId[];
  productionPrompt?: string;
  productionChatModel?: string;
}

export interface ImageVersion {
  id: string;
  assetId: AssetId;
  parentVersionIds: string[];
  referenceAssetIds: AssetId[];
  attributes: { texture?: Texture; lighting?: Lighting };
  createdAt: number;
  request?: { prompt?: string; feedback?: string[]; notes?: string[]; referenceParts?: string[]; regions?: Region[]; referenceAssetId?: AssetId };
}

export type ReviewCategory = "menu-accuracy" | "visual-realism" | "composition" | "creative-direction";
export type ReviewAction = "confirm-menu" | "professional" | "cleanup" | AlternativeGroup;
export type Region = [x: number, y: number, width: number, height: number];

export interface AIReview {
  id: string;
  assetId: AssetId;
  category: ReviewCategory;
  priority: "needs-confirmation" | "recommended" | "optional";
  title: string;
  description: string;
  annotation: Region;
  action?: ReviewAction;
}

export interface ProjectBrief {
  title: string;
  intendedUse: string;
  desiredStyle: string;
  confirmedMenuDetails: string[];
  excludedIngredients: string[];
  constraints: string[];
}
