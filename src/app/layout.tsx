import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.SITE_URL
  || (process.env.NODE_ENV === "development" ? "http://127.0.0.1:3000" : undefined);

const previewImage = {
  url: "/brand/thumbnail.png",
  width: 1600,
  height: 840,
  alt: "흰 배경 위의 cue. 워드마크",
};

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: "cue.",
  description: "AI Art Director · Creative Capstone Design Project",
  openGraph: { images: [{ ...previewImage, type: "image/png" }] },
  twitter: { card: "summary_large_image", images: [previewImage] },
};

export const viewport: Viewport = { viewportFit: "cover", interactiveWidget: "resizes-content", themeColor: "#141317" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
