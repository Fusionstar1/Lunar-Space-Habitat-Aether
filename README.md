# Aether site (Vercel)

The Aether project website: NASA HUNCH 2026–27, Frisco ISD Career and Technical Education Center.

Built with Next.js (App Router), TypeScript, three.js for the 3D model and Motion for the animations. The look (night on the lunar surface: near-black navy, one mint accent, tight bold lettering, small mono labels) is set by the tokens at the top of `app/globals.css`. The fonts are Inter Tight and IBM Plex Mono, bundled with the site. The pages are static; the only server code is the small room-chat endpoint. It runs on Vercel's Hobby plan.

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
| `content/rooms.ts` | Every room in the interactive model: write-up, parts, position |
| `content/ai.ts` | Agent plan, iterations, model results, sound feature |
| `content/agentRun.ts` | The stops of the agent walkthrough |
| `content/electronics.ts` | Parts list, pins, controller states |
| `content/wiring.ts` | The breadboard drawing: parts, wires and where each part sits on the model |
| `content/timeline.ts` | Timeline, work split, lessons |

Images are in `public/assets/`. The 3D model on the Habitat page reads the CAD piece files in `public/cad/`.

## Room chat ("Ask about this room")

The chat on the Habitat page works with no setup: it answers from the room notes in `content/rooms.ts`.

To have Claude write the answers instead (still using only those notes):

1. Get an API key from the Anthropic Console.
2. In Vercel: Project → Settings → Environment Variables → add `ANTHROPIC_API_KEY` with the key. Never put the key in a file in this repository.
3. Redeploy.

Optional: set `AETHER_CHAT_MODEL` to choose the model (default `claude-haiku-5-5`).

Things to know: every AI answer costs a little money on that key, and the site is public. The endpoint limits each visitor to 8 questions a minute, caps question and answer length, and falls back to the notes if the AI call fails, but set a spending limit on the key as well.

## Updating the 3D model

`tools/cad_gym_update.py` is the script that applied the gym, galley and lab changes to the CAD pieces in `public/cad/` and redrew `public/assets/floor1_plan.jpg`. It needs the original piece files, which are not in this repository.

## The lunar renders

The pictures at the top of each page (`public/assets/scene-*.jpg`) are renders of our own habitat model on a generated lunar surface. `tools/lunar_scene.html` is the three.js scene that produced them (terrain, craters, low Sun, stars); the color grade and film grain were added afterward.

## Add the Portfolio section later

1. Create `app/portfolio/page.tsx` (copy `app/timeline/page.tsx` as a starting point).
2. Add `{ href: "/portfolio", label: "Portfolio" }` to `NAV` in `content/site.ts`.

## Run it on your own computer (optional)

Needs Node.js 20.9 or newer.

```
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm test           # unit tests (CAD decoder, room picking, chat answers)
npm run build      # the same build Vercel runs
```
