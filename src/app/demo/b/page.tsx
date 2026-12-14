import { DemoFrame } from "@/components/demo/demo-frame";
import { MobileEditor } from "@/components/mobile-editor/mobile-editor";

export const metadata = { title: "Version B · cue." };

export default function DemoBPage() {
  return <DemoFrame version="B"><MobileEditor demo /></DemoFrame>;
}
