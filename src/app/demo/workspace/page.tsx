import { MobileEditor } from "@/components/mobile-editor/mobile-editor";

export default async function WorkspacePage({ searchParams }: { searchParams: Promise<{ sample?: string; project?: string }> }) {
  const { sample, project } = await searchParams;
  const projectId = typeof project === "string" && /^[a-z0-9-]{1,60}$/.test(project) ? project : undefined;
  return <MobileEditor key={sample === "1" ? "sample" : projectId ?? "project"} sample={sample === "1"} projectId={projectId} />;
}
