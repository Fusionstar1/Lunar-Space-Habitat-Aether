import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Aether — A Lunar Smart Habitat", template: "%s — Aether" },
  description: "Aether is a NASA HUNCH 2026–27 project: a two-floor lunar habitat with an AI that looks after its crew, built by students at the Frisco ISD Career and Technical Education Center.",
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <MotionProvider>
          <SiteHeader />
          <main className="wrap">{children}</main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
