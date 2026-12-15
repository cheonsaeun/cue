import { canUseFoodReference, type Refinement } from "@/data/makguksu/refinement";
import { reviews } from "@/data/makguksu/reviews";
import type { AIReview, AlternativeGroup, AssetId, Lighting, Texture } from "@/data/makguksu/model";

type GenerationRequest = { current?: AssetId; prompt: string };
type GenerationResult = { assetId: AssetId };
export interface AIProvider {
  generate(request: GenerationRequest): Promise<GenerationResult | null>;
  refine(current: AssetId, request: Refinement, product?: "S00"): Promise<GenerationResult | null>;
  review(assetId: AssetId): AIReview[];
  getAlternatives(group: AlternativeGroup): readonly AssetId[];
  compose(request: { texture: Texture; lighting: Lighting; product: "S00" }): Promise<GenerationResult>;
}

const finalAssets = {
  natural: { warm: "F01", clean: "F02" },
  sharp: { warm: "F04", clean: "F03" },
} as const;

const alternatives = { texture: ["T01", "T02"], lighting: ["L01", "L02"] } as const;
const transitions: Partial<Record<AssetId, [RegExp, AssetId][]>> = {
  G01: [[/열무|오이|그릇.*(전체|잘리)|고명/, "G02"]],
  G02: [[/전문|촬영|스튜디오/, "G03"]],
  G03: [[/반찬|컵|소품|배경.*(정리|제거)/, "G04"]],
  G04: [
    [/선명|또렷/, "T02"], [/따뜻|자연광/, "L02"], [/깨끗|밝(게|고|은)/, "L01"],
    [/자연스러운 질감|질감만|유지.*현실/, "T01"], [/현실|AI스럽|ai스럽/, "R01"],
  ],
  R01: [[/다시|현실|질감/, "R02"]],
};

export function waitForMock<T>(value: T) {
  return new Promise<T>((resolve) => setTimeout(() => resolve(value), 950));
}

function result(assetId: AssetId) {
  return waitForMock<GenerationResult>({ assetId });
}

export const mockProvider: AIProvider = {
  async generate({ current, prompt }) {
    const assetId = current
      ? transitions[current]?.find(([pattern]) => pattern.test(prompt))?.[1]
      : /막\s*국수/.test(prompt) ? "G01" : undefined;
    return assetId ? result(assetId) : null;
  },
  async refine(current, { feedback, notes, lighting, referenceParts }, product) {
    const has = (id: string) => feedback.includes(id);
    const menuChange = notes.some((note) => /열무\s*김치/.test(note) && /오이.{0,12}(대신|제외|빼|없이|안\s*(들어|넣))/.test(note));
    const removeSeaweed = notes.some((note) => /김\s*가루.{0,16}(없애|빼|제거|제외|없이|넣지)/.test(note));
    const food = has("G04-food") && product && canUseFoodReference(referenceParts ?? []);
    const light = has("G04-light") && lighting;
    const output = current === "G01" && has("G01-toppings") && menuChange ? "G02"
      : current === "G02" && has("G02-rim") && has("G02-style") && removeSeaweed ? "G03"
      : current === "G03" && has("G03-cup") && has("G03-sides") ? "G04"
      : current === "G04" && food && light ? finalAssets.natural[light]
      : current === "G04" && food && !has("G04-light") ? "T01"
      : current === "G04" && light && !has("G04-food") ? alternatives.lighting[light === "warm" ? 1 : 0]
      : current === "F01" && has("final-sharpen") ? finalAssets.sharp.warm
      : current === "F02" && has("final-sharpen") ? finalAssets.sharp.clean
      : undefined;
    return output ? result(output) : null;
  },
  review: (assetId) => reviews[assetId],
  getAlternatives: (group) => alternatives[group],
  compose: ({ texture, lighting }) => result(finalAssets[texture][lighting]),
};
