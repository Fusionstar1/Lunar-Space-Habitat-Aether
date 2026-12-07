# Aether site (Vercel)

The Aether project website: NASA HUNCH 2026–27, Frisco ISD Career and Technical Education Center.

Built with Next.js (App Router) and TypeScript. Every page is static, so it runs on Vercel's free Hobby plan with no settings to change.

## Put it on Vercel

1. Create a new repository on GitHub (for example `aether-vercel`) and upload everything in this folder. Drag the folders in using Chrome or Edge so `app/`, `components/`, `content/`, `lib/` and `public/` keep their structure. Do not upload `node_modules` or `.next`.
2. Go to https://vercel.com/new and sign in with the same GitHub account.
3. Pick the repository and press **Deploy**. Vercel detects Next.js by itself.
4. After about a minute you get a link like `https://aether-vercel.vercel.app`.

From then on, every change you commit on GitHub redeploys the site automatically.

## Change the content

All of the words and tables live in `content/`. You do not need to touch the page code for normal updates.

| File | What it holds |
|---|---|
| `content/site.ts` | Navigation, team names, school, "last updated" date |
| `content/problem.ts` | Requirements, design matrix, previous solutions, patents, articles |
| `content/habitat.ts` | Revision log, rooms, greenhouse, model facts, open items |
| `content/ai.ts` | Agent plan, iterations, model results, sound feature |
| `content/electronics.ts` | Parts list, pins, controller states |
| `content/timeline.ts` | Timeline, work split, lessons |

Images are in `public/assets/`. The 3D model on the Habitat page reads the CAD piece files in `public/cad/`.

## Add the Portfolio section later

1. Create `app/portfolio/page.tsx` (copy `app/timeline/page.tsx` as a starting point).
2. Add `{ href: "/portfolio", label: "Portfolio" }` to `NAV` in `content/site.ts`.

## Run it on your own computer (optional)

Needs Node.js 20.9 or newer.

```
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm test           # tests for the CAD file decoder
npm run build      # the same build Vercel runs
```
