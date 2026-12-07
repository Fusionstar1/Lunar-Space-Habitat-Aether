import Image from "next/image";
import { SITE } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div className="partners">
          <a href="https://nasahunch.com" aria-label="NASA HUNCH">
            <Image src="/assets/nasa-hunch.png" alt="NASA HUNCH" width={96} height={54} style={{ height: 44, width: "auto" }} />
          </a>
          <Image src="/assets/frisco-cte.png" alt="Frisco ISD Career and Technical Education Center" width={120} height={54} style={{ height: 44, width: "auto" }} />
        </div>
        <div className="footnote">
          <p>
            Aether · {SITE.program} · {SITE.school}
          </p>
          <p>
            Figures on this site come from our own project documents and have not been independently verified. Last updated {SITE.lastUpdated}.
          </p>
        </div>
      </div>
    </footer>
  );
}
