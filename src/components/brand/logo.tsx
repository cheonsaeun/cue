import Image from "next/image";

export function Logo({ width = 88, theme = "light" }: { width?: number; theme?: "light" | "dark" }) {
  const src = theme === "dark" ? "/brand/cue-wordmark-dark.svg" : "/brand/cue-wordmark.svg";
  return <Image src={src} alt="cue." width={160} height={54}
    className="cue-logo" style={{ width }} unoptimized />;
}
