import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Ambient } from "@/components/Ambient";
import { Cosmos } from "@/components/Cosmos";
import { MotionProvider } from "@/components/motion";
import { PageSwitch } from "@/components/PageSwitch";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "@fontsource/inter-tight/500.css";
import "@fontsource/inter-tight/600.css";
import "@fontsource/inter-tight/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Aether — A Lunar Smart Habitat", template: "%s — Aether" },
  description: "Aether is a NASA HUNCH 2026–27 project: a two-floor lunar habitat with an AI that looks after its crew, built by students at the Frisco ISD Career and Technical Education Center.",
};

export const viewport: Viewport = { themeColor: "#07040f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Cosmos />
        <Ambient />
        <MotionProvider>
          <SiteHeader />
          <ScrollProgress />
          <main className="wrap">{children}</main>
          <SiteFooter />
          <PageSwitch />
        </MotionProvider>
      </body>
    </html>
  );
}
