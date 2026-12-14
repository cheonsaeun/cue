import { DemoFrame } from "@/components/demo/demo-frame";
import { ConversationalDemo } from "@/components/demo/conversational-demo";

export const metadata = { title: "Version A · Conversational AI" };

export default function DemoAPage() {
  return <DemoFrame version="A"><ConversationalDemo /></DemoFrame>;
}
