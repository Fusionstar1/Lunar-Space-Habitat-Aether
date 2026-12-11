/** Shared site facts. Edit here and every page updates. */

export interface NavItem {
  href: string;
  label: string;
  /** shown in the vertical strip at the right edge on wide screens */
  side?: boolean;
}

/**
 * To add the Portfolio section later: create app/portfolio/page.tsx
 * and add { href: "/portfolio", label: "Portfolio" } to this list.
 */
export const NAV: readonly NavItem[] = [
  { href: "/problem", label: "Research" },
  { href: "/habitat", label: "Habitat" },
  { href: "/ai", label: "AI & Sound" },
  { href: "/electronics", label: "Electronics" },
  { href: "/timeline", label: "Timeline" },
  { href: "/", label: "Destinations" },
  // these two sit in a vertical strip at the right edge on wide screens
  { href: "/coming-soon", label: "Coming soon", side: true },
  { href: "/team", label: "Team", side: true },
];

export const SITE = {
  name: "Aether",
  tagline: "A lunar smart habitat that pays attention to its crew.",
  program: "NASA HUNCH 2026–27",
  tracks: "Software, Biomedical Engineering and Architecture tracks",
  school: "Frisco ISD Career and Technical Education Center",
  schoolCity: "Frisco, Texas",
  instructor: "Forrest Medcalf",
  lastUpdated: "December 10, 2026",
} as const;

export interface TeamMember {
  name: string;
  email: string;
}

export const TEAM: readonly TeamMember[] = [
  { name: "Sanjit Akula", email: "sanjitakula@gmail.com" },
  { name: "Yasho Chopperla", email: "yasho.sc@gmail.com" },
];

/** How far along a piece of work is. Shown as a plain label so nothing reads as finished when it is not. */
export type Status = "Done" | "In progress" | "Planned" | "Proposed" | "Concept" | "On hand" | "Designed";
