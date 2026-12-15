"use client";

import { create, createStore, type StateCreator } from "zustand";
import { persist } from "zustand/middleware";
import { assets } from "@/data/makguksu/assets";
import type { AlternativeGroup, AssetId, ImageVersion, ProjectBrief, Region } from "@/data/makguksu/model";
import { feedbackFor, type ReferencePart, type Refinement } from "@/data/makguksu/refinement";
import { mockProvider } from "@/lib/ai/mock-provider";
import { demoProjectPart, readDemoSession, writeDemoSession } from "@/lib/demo/session";

const initialBrief: ProjectBrief = {
  title: "비빔막국수 메뉴 사진", intendedUse: "식당 메뉴판", desiredStyle: "전문적인 식당 메뉴 사진",
  confirmedMenuDetails: [], excludedIngredients: [], constraints: [],
};
const menuDetails = {
  confirmedMenuDetails: ["열무김치", "삶은 달걀 반 개"],
  excludedIngredients: ["오이"],
  constraints: [],
};
type Composition = { product?: "S00"; textureId?: string; lightingId?: string };
export type FeedbackNote = { id: string; text: string; photo?: "S00"; region?: Region; referenceParts?: ReferencePart[] };
type Project = { notes: Record<string, FeedbackNote[]>; versions: ImageVersion[]; selectedId?: string; brief: ProjectBrief; composition: Composition };
type WorkspaceStore = Project & {
  past: Project[];
  busy: boolean;
  error: string;
  select: (id: string) => void;
  updateBrief: (brief: ProjectBrief) => void;
  setSlot: (slot: keyof Composition, value?: string) => void;
  add: (assetId: AssetId, parentIds?: string[], save?: boolean, request?: ImageVersion["request"]) => void;
  collect: (group: AlternativeGroup, assetId: AssetId, parentId: string) => void;
  setNotes: (versionId: string, notes: FeedbackNote[]) => void;
  refine: (request: Refinement) => Promise<boolean>;
  generate: (prompt: string) => Promise<boolean>;
  compose: () => Promise<boolean>;
  undo: () => void;
  reset: () => void;
};

function empty(): Project {
  return { notes: {}, versions: [], selectedId: undefined, brief: initialBrief, composition: {} };
}

function snapshot({ versions, selectedId, brief, composition, notes }: Project): Project {
  return { versions, selectedId, brief, composition, notes };
}

function makeVersion(assetId: AssetId, parentVersionIds: string[], referenceAssetIds: AssetId[] = []): ImageVersion {
  return {
    id: crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("-"), assetId, parentVersionIds, referenceAssetIds, createdAt: Date.now(),
    attributes: {
      texture: assetId === "T01" ? "natural" : assetId === "T02" ? "sharp" : undefined,
      lighting: assetId === "L01" ? "clean" : assetId === "L02" ? "warm" : undefined,
    },
  };
}

export const sampleVersions: ImageVersion[] = (["G01", "G02", "G03", "G04"] as const).map((assetId, index, list) => ({
  id: assetId, assetId, parentVersionIds: index ? [list[index - 1]] : [], referenceAssetIds: [],
  attributes: {}, createdAt: index, request: { prompt: assets[assetId].productionPrompt },
}));

const workspaceState = (session: () => unknown): StateCreator<WorkspaceStore> => (set, get) => ({
  ...empty(), past: [], busy: false, error: "",
  select: (selectedId) => set({ selectedId, error: "" }),
  updateBrief: (brief) => set((state) => ({ brief, past: [...state.past, snapshot(state)] })),
  setSlot: (slot, value) => set((state) => ({
    composition: { ...state.composition, [slot]: value }, past: [...state.past, snapshot(state)], error: "",
  })),
  add: (assetId, parentIds, save, request) => set((state) => {
    const parents = parentIds ?? (state.selectedId ? [state.selectedId] : []);
    const referenceAssetIds: AssetId[] = request?.referenceAssetId ? [request.referenceAssetId]
      : assetId.startsWith("F") ? ["S00"] : [];
    const version = { ...makeVersion(assetId, parents, referenceAssetIds), request };
    const composition = { ...state.composition };
    if (save && version.attributes.texture) composition.textureId = version.id;
    if (save && version.attributes.lighting) composition.lightingId = version.id;
    return {
      versions: [...state.versions, version], selectedId: version.id, composition,
      brief: assetId === "G02" ? { ...state.brief, ...menuDetails }
        : assetId === "G03" ? { ...state.brief, excludedIngredients: ["오이", "김가루"], constraints: ["그릇 전체가 보이도록 구성"] }
        : state.brief,
      past: [...state.past, snapshot(state)], error: "",
    };
  }),
  collect: (group, assetId, parentId) => set((state) => {
    if (state.busy || !mockProvider.getAlternatives(group).includes(assetId) ||
        !state.versions.some((version) => version.id === parentId && version.assetId === "G04")) return state;
    const existing = state.versions.find((version) => version.assetId === assetId && version.parentVersionIds.includes(parentId));
    const version = existing ?? makeVersion(assetId, [parentId]);
    const slot = group === "texture" ? "textureId" : "lightingId";
    if (state.composition[slot] === version.id) return state;
    return {
      versions: existing ? state.versions : [...state.versions, version],
      composition: { ...state.composition, [slot]: version.id },
      past: [...state.past, snapshot(state)],
      error: "",
    };
  }),
  setNotes: (versionId, notes) => set((state) => ({ notes: { ...state.notes, [versionId]: notes }, error: "" })),
  refine: async (request) => {
    const state = get();
    const sessionId = session();
    const source = state.versions.find(({ id }) => id === state.selectedId);
    if (!source || state.busy) return false;
    set({ busy: true, error: "" });
    try {
      const output = await mockProvider.refine(source.assetId, request, request.referenceAssetId ?? state.composition.product);
      if (sessionId !== session()) return false;
      if (!output) {
        set({ error: "선택한 항목에 대응하는 예시 이미지가 없어요. 준비된 수정 항목을 확인해 주세요." });
        return false;
      }
      const labels = new Map(feedbackFor(source.assetId).map(({ id, title }) => [id, title]));
      labels.set("G04-food", "인위적인 질감 표현이 감지되었어요.");
      labels.set("G04-light", request.lighting === "warm" ? "따뜻한 자연광 분위기" : "밝고 정갈한 분위기");
      labels.set("final-sharpen", "음식이 더 선명하게 보이도록 보정");
      get().add(output.assetId, [source.id], false, {
        feedback: request.feedback.map((id) => labels.get(id) ?? id),
        notes: request.notes,
        referenceParts: request.referenceParts,
        regions: request.regions?.length ? request.regions : undefined,
        referenceAssetId: request.referenceAssetId,
      });
      return true;
    } finally {
      if (sessionId === session()) set({ busy: false });
    }
  },
  generate: async (prompt) => {
    const state = get();
    const sessionId = session();
    if (state.busy || !prompt.trim()) return false;
    const source = state.versions.find((version) => version.id === state.selectedId);
    set({ busy: true, error: "" });
    try {
      const output = await mockProvider.generate({ current: source?.assetId, prompt });
      if (sessionId !== session()) return false;
      if (!output) {
        set({ error: source ? "이 버전에서 지원하는 수정 방향을 AI 리뷰에서 확인해 주세요." : "비빔막국수 메뉴 사진 요청으로 시작해 보세요." });
        return false;
      }
      get().add(output.assetId, source ? [source.id] : [], false, { prompt });
      return true;
    } finally {
      if (sessionId === session()) set({ busy: false });
    }
  },
  compose: async () => {
    const state = get();
    const sessionId = session();
    const { textureId, lightingId, product } = state.composition;
    const texture = state.versions.find(({ id }) => id === textureId)?.attributes.texture;
    const lighting = state.versions.find(({ id }) => id === lightingId)?.attributes.lighting;
    if (!texture || !lighting || !product || !textureId || !lightingId || state.busy) return false;
    set({ busy: true, error: "" });
    try {
      const output = await mockProvider.compose({ texture, lighting, product });
      if (sessionId !== session()) return false;
      get().add(output.assetId, [textureId, lightingId], false, { referenceAssetId: product });
      return true;
    } finally {
      if (sessionId === session()) set({ busy: false });
    }
  },
  undo: () => set((state) => {
    const previous = state.past.at(-1);
    return previous && !state.busy ? { ...previous, past: state.past.slice(0, -1), error: "" } : {};
  }),
  reset: () => {
    if (!get().busy) set({ ...empty(), past: [], error: "" });
  },
});

export const useWorkspace = create<WorkspaceStore>()(persist<WorkspaceStore, [], [], Project>(workspaceState((): string | undefined => useWorkspace.persist.getOptions().name), {
  name: "guided-creative-workspace-v1",
  partialize: snapshot,
  merge: (persisted, current) => ({ ...current, ...empty(), ...(persisted as Project | undefined), past: [], busy: false, error: "" }),
  skipHydration: true,
}));

export function createDemoWorkspace() {
  let session = 0;
  const store = createStore<WorkspaceStore>()(workspaceState(() => session));
  return Object.assign(store, {
    connectSession(id: string, number: number) {
      const part = demoProjectPart("b-workspace", number);
      const restored = readDemoSession<Project & { past: Project[] }>(part);
      if (restored) store.setState(restored);
      const disconnect = store.subscribe((state) => {
        writeDemoSession(part, { ...snapshot(state), past: state.past }, id);
      });
      return () => {
        session += 1;
        disconnect();
      };
    },
    resetSession() {
      session += 1;
      store.setState({ ...empty(), past: [], busy: false, error: "" });
    },
  });
}

export function loadSample() {
  useWorkspace.setState({
    ...empty(), versions: sampleVersions, selectedId: "G04",
    brief: { ...initialBrief, ...menuDetails, excludedIngredients: ["오이", "김가루"], constraints: ["그릇 전체가 보이도록 구성"] }, past: [], error: "",
  });
}
