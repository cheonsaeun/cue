import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guided Creative Workspace",
  description: "AI Art Director · Creative Capstone Design Project",
};

export const viewport: Viewport = { viewportFit: "cover", interactiveWidget: "resizes-content", themeColor: "#141317" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
