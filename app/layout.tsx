import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cosmos } from "@/components/Cosmos";
import { GazetteTransition } from "@/components/GazetteTransition";
import { MotionProvider } from "@/components/motion";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "@fontsource/limelight/400.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/josefin-sans/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/900.css";
import "@fontsource/unifrakturcook/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Aether — A Lunar Smart Habitat", template: "%s — Aether" },
  description: "Aether is a NASA HUNCH 2026–27 project: a two-floor lunar habitat with an AI that looks after its crew, built by students at the Frisco ISD Career and Technical Education Center.",
};

export const viewport: Viewport = { themeColor: "#2a2927", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Cosmos />
        <MotionProvider>
          <SiteHeader />
          <ScrollProgress />
          <main className="wrap">{children}</main>
          <SiteFooter />
          <GazetteTransition />
        </MotionProvider>
      </body>
    </html>
  );
}
