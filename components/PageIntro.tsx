import Image from "next/image";
import type { ReactNode } from "react";
import { NAV } from "@/content/site";

type Scene = "wide" | "low" | "exploded" | "hero";

interface PageIntroProps {
  title: string;
  /** the last word or two of the title, shown in the accent color */
  accent?: string;
  /** which page this is, to show its place in the site (the nav path) */
  path: string;
  scene?: Scene;
  children?: ReactNode;
}

const SCENE_ALT: Record<Scene, string> = {
  wide: "Render of the Aether habitat standing alone on the lunar surface under a black sky",
  low: "Render of the Aether habitat seen from ground level on the lunar surface",
  exploded: "Render of the habitat with its roof and upper floor lifted apart above the lunar surface",
  hero: "Render of the two-floor Aether habitat on the lunar surface",
};

/** The framed opening of every page: a render of our habitat on the Moon, with the page name set over it. */
export function PageIntro({ title, accent, path, scene = "wide", children }: PageIntroProps) {
  const index = Math.max(0, NAV.findIndex((item) => item.href === path));
  const plain = accent && title.endsWith(accent) ? title.slice(0, title.length - accent.length) : title;
  return (
    <header className="frame page-intro">
      {/* served as-is: the optimizer crushes the film grain and dark tones into mush */}
      <Image className={`frame-image${scene === "low" ? " is-flipped" : ""}`} src={`/assets/scene-${scene}.jpg`} alt={SCENE_ALT[scene]} fill priority unoptimized />
      <div className="frame-shade" />
      <div className="frame-top">
        <span className="tick">
          {String(index + 1).padStart(2, "0")} / {String(NAV.length).padStart(2, "0")}
        </span>
        <span className="micro">Aether · Lunar smart habitat</span>
      </div>
      <div className="frame-body">
        <h1>
          {plain}
          {accent && plain !== title ? <em>{accent}</em> : null}
        </h1>
        {children ? <div className="lead">{children}</div> : null}
      </div>
    </header>
  );
}
