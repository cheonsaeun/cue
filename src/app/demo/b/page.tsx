import { DemoFrame } from "@/components/demo/demo-frame";
import { DemoProjects } from "@/components/mobile-editor/demo-projects";

export const metadata = { title: "Version B · cue." };

export default function DemoBPage() {
  return <DemoFrame version="B"><DemoProjects /></DemoFrame>;
}
