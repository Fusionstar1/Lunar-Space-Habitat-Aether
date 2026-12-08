import Image from "next/image";
import type { ReactNode } from "react";
import { NAV } from "@/content/site";

type Scene = "home" | "problem" | "habitat" | "ai" | "electronics" | "timeline" | "team";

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
  home: "The Aether habitat at night on the lunar surface, lit warm from inside, with a glowing light loop around its upper floor and a purple galaxy overhead",
  problem: "The habitat as one small light on a wide, empty lunar plain under an enormous purple galaxy",
  habitat: "The habitat with its upper floor and roof lifted apart, each floor lit from inside",
  ai: "The habitat seen from above, with rings of green light spreading across the ground around it",
  electronics: "A close view of the habitat with its light loop glowing in rainbow colors around the upper floor",
  timeline: "The habitat seen from low on the ground against a bright purple galaxy, with long shadows",
  team: "Two astronauts standing on the lunar surface looking at the lit habitat",
};

/** The framed opening of every page: a render of our habitat on the Moon, with the page name set over it. */
export function PageIntro({ title, accent, path, scene = "home", children }: PageIntroProps) {
  const index = Math.max(0, NAV.findIndex((item) => item.href === path));
  const plain = accent && title.endsWith(accent) ? title.slice(0, title.length - accent.length) : title;
  return (
    <header className="frame page-intro">
      {/* served as-is: the optimizer crushes the film grain and dark tones into mush */}
      <Image className={`frame-image is-${scene}`} src={`/assets/scene-${scene}.jpg`} alt={SCENE_ALT[scene]} fill priority unoptimized />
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
