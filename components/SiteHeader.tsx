"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/content/site";
import { SPRING } from "./motion";

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className={`site-header${pathname === "/" ? " is-home" : ""}`}>
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label="Aether home">
          <Image src="/assets/favicon.png" alt="" width={46} height={46} />
          <span>
            AETHER
            <small>A home on the Moon that looks after its crew</small>
          </span>
        </Link>
        <nav aria-label="Main">
          <ul className="nav">
            {NAV.map((item) => {
              const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href} className={item.side ? "is-side" : undefined}>
                  <Link href={item.href} aria-current={current ? "page" : undefined}>
                    {item.label}
                    {/* One shared indicator that glides between links instead of jumping. */}
                    {current ? <motion.span layoutId="nav-indicator" className="nav-indicator" transition={SPRING} /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      {/* On wide screens Coming soon and Team move to a vertical strip at the right edge, under the tabs (the same links are hidden above). */}
      <nav className="side-tabs" aria-label="More pages">
        <i />
        {NAV.filter((item) => item.side).map((item) => (
          <Link key={item.href} href={item.href} aria-current={pathname.startsWith(item.href) ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
        <i />
      </nav>
    </header>
  );
}
