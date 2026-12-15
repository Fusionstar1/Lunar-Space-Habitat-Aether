# Aether site (Vercel)

The Aether project website: NASA HUNCH 2026–27, Frisco ISD Career and Technical Education Center.

Built with Next.js (App Router), TypeScript, three.js for the 3D model and Motion for the animations. The look is night on the lunar surface under a purple galaxy: near-black violet, Space Grotesk headings, Inter Tight text, IBM Plex Mono labels, and a pink-to-violet accent. It is set by the tokens at the top of `app/globals.css`. The fonts are bundled with the site. The pages are static; the only server code is the small room-chat endpoint. It runs on Vercel's Hobby plan.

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

## The pictures at the top of each page

`public/assets/scene-<page>.jpg`, one per page. They are made with `tools/moon_scene.html` and graded with `tools/galaxy_grade.py`.

- **Ground and mountains:** NASA LOLA elevation data for the lunar south pole (CGI Moon Kit, `ldem_64_uint`), cut out by `tools/dem_patch.py`. The view is from about 88.2°S, 153°W, picked for its skyline; it is not our stated landing site. The data has one sample about every 470 m, so small craters and rocks are generated.
- **Sky:** NASA Deep Star Map 2020, tinted toward violet. Its brightness and angle are chosen for looks; with the Sun up you would not see stars like this.
- **Habitat:** our own CAD from `public/cad`, lit from inside. The glowing loop is the WS2812B strip from our electronics plan; the interior lighting and the sound rings are artwork.
- **Neighbors:** a crewed lander, rovers, three small robots, an excavator, solar masts, a communications mast, cargo landers and a power unit. They stand for the kinds of hardware NASA describes for a south-pole base and are simple stand-ins, not models of real vehicles.

The two NASA files are large (about 320 MB and 165 MB) and are not in this repository. To re-render, place `southpole_1536_200m.f32` and `sky.jpg` in a `__data` folder next to the site, serve the folder, and open `tools/moon_scene.html?shot=home`. Check NASA's media guidelines for the credit line before publishing.

## The sky behind the pages

`components/Cosmos.tsx` draws a dense field of stars, a steady stream of shooting stars and one far galaxy over `public/assets/sky-deep.jpg`, a dimmed crop of NASA's Deep Star Map 2020. The star count and shooting-star rate are chosen for looks. To calm it down, lower the star count or the shooting-star rate near the top of that file.

## Depth and light

`components/Ambient.tsx` gives the site its layers: the backdrop, the top picture and the picture strip move at different speeds as you scroll (parallax). The still grain over the stars is the `.cosmos-grain` rule in `app/globals.css`; lower its `opacity` for less texture. `.cosmos-speckle` is the coarser speckled grain carried over from the retro version. All of it is off for visitors who ask for reduced motion.

## The home page map

`components/DestinationMap.tsx` is the top of the home page: a map that fills the first screen, with the Moon and habitat at the bottom and the other pages as stops around it. To add a page (for example Portfolio), add one entry to `STOPS` with a position on the 1480 × 832 map, a size, a color, a picture and an icon. Links on the map always use the light-speed jump.

What sits behind the stops:

- **Lines**: `public/assets/map-lines.svg`, drawn by `tools/map_lines.py` as hairlines with no end dots. If you move or add a stop, make the same change in that script and run `python3 tools/map_lines.py` so no line runs through a circle. The page shows the drawing twice, a hair apart, through a rough "ink" filter.
- **Sun emblem**: `public/assets/sun-crest.svg`, our own drawing of the traditional solar plexus (Manipura) symbol, made by `tools/sun_crest.js` (run `node tools/sun_crest.js` after changing it). The petals, circle and rays turn once every four minutes; the triangle in the middle (`sun-crest-center.svg`) stays still.
- **Planets**: `components/Planets.tsx` draws Earth, Jupiter, Saturn, Uranus and Neptune with three.js, lit from the sun medallion, turning once in about nine minutes. The surface maps in `public/assets/planets/` are from Solar System Scope (CC BY 4.0); the credit line on the map must stay. Sizes and positions are not to scale.
- **Moon**: `public/assets/moon-full.webp`, made from NASA's Lunar Reconnaissance Orbiter color map. The picture has a shadowed side, so it swings 30° toward its bright side over five minutes and then back, instead of turning all the way round.
- **Chart texture**: a faint grid, guide rings and paper grain (`Backdrop` in `DestinationMap.tsx`).
- On phones (under 760 px) the stops become a grid and the planets, medallion, lines and texture are hidden. Visitors who ask for reduced motion get everything still.

**"Click the model" hint** (`components/ModelHint.tsx`, rules in `lib/modelHint.ts`): on the Habitat page, a small hint shows over the 3D model about a second after it comes on screen, stays 6 seconds, then fades. It comes back only after 2 minutes with no click, drag, zoom or button press on the model. Change the times in `HINT_TIMING`.

**Seated figure on the home map**: `public/assets/figure.webp`, made by `tools/figure_build.py` from `tools/source/figure-source.png` (a picture the team made with an image generator). The script removes the black background, adds a soft shadow so the hands show over the Moon, and prints the CSS box that lines the empty circle between the hands up with the Habitat button. To swap in a sharper picture, replace the source file, set `CIRCLE` to where the empty circle is, run the script and paste the printed box into `.dm-figure` in `app/globals.css`. Hidden on phones.

**Full-screen habitat tour** (`components/ImmersiveTour.tsx`, rules in `lib/tour.ts`, stops in `content/tourViews.ts`): **Play tour** (in the bar above the model and on the model itself) opens a full-screen walk. It starts on the 2D blueprint of both floors, then the habitat on the Moon, in through the hatch and from room to room, using the 23 rendered 360° views in `public/realistic/pano/`. Scrolling, swiping or the arrow keys move forward and back; left alone it moves by itself; moving the mouse looks around; the marks on the right jump to a section; Esc or Close leaves. Where the sky is in sight the shader paints a sunset over the pictures' black sky. That is for looks only: the real lunar sky is black. To change the stops, edit `tools/realistic_views.json` and run `python3 tools/tour_views.py`.

**CAD model depth range** (`lib/stage.ts`): the camera's near and far planes are fitted round the model every frame. With the old fixed range (10 to 14000) walls flickered while the model turned.

**Top bar** (`components/SiteHeader.tsx`, tabs in `content/site.ts`): on the home page it has no background and sits over the map. "Destinations" is the home page. On screens 1100 px and wider, the tabs marked `side: true` (Coming soon, Team) move to a vertical strip at the right edge, under the tabs.

**Shooting stars** (`components/Cosmos.tsx`): thin, fast and rare, at most two at once, one every 3.5 to 10.5 seconds, hair-thin and faint.

The small buttons on the Moon open the Habitat page straight on a floor or room: Greenhouse goes to the greenhouse, and Floor 1 and Floor 2 show their rooms in a ring (hover with a mouse, focus with the keyboard, or tap once on a touch screen). The links look like `/habitat?room=gym` or `/habitat?floor=2`; `lib/roomLink.ts` builds and reads them, and an address that names no real room is ignored. Any other page can link to a room the same way.

## Page switches

`components/PageSwitch.tsx` and `lib/transition.ts`. Most pages use a star jump. Habitat opens through airlock doors, AI & Sound arrives on rings and level bars, Electronics powers on behind a rainbow light bar. To give another page its own switch, add a line to `KIND_BY_PATH` in `lib/transition.ts`. Visitors who ask their device for reduced motion get plain links.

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

## Research documents

The bottom of the Research page shows the team's actual notebook documents. Clicking a card opens the real PDF in a new browser tab.

- `content/research.ts` lists the groups, the steps in each group, the documents in each step and the reflections for that step. Reflections are each person's own words, copied exactly from the document they gave us; do not edit them for style. A step can carry one reflection from each person.
- `public/research/files/<id>.pdf` is the PDF that opens, and `public/research/thumbs/<id>.webp` is the small picture on the card. **Both folders must be uploaded to GitHub**, or the cards will open to an error page. `content/researchPages.json` records each document's page count.
- `tools/research_build.py` makes all of those from the source folder: `python3 tools/research_build.py /path/to/Hunch`. It needs poppler (`pdftoppm`, `pdfinfo`), LibreOffice and Pillow. Word and Excel files are converted to PDF. To add a document, add it to `DOCS` in that script and to `content/research.ts`, then run the script. `lib/research.test.ts` fails if the two lists disagree or a file is missing.
- Two documents are cleaned before publishing: the mentors page has emails and a phone number covered, and the logo page has a Drive link cropped off. Their PDFs are made from the cleaned pages.
- Documents written for version 1 of the model carry a short note saying so (`versionOne: true`).

## Coming soon page

`app/coming-soon/page.tsx` shows short sneak peeks of planned work; the text is in `content/comingSoon.ts`. Every entry must say honestly what stage it is at (Idea, Planned, Parts on the way). When something is built, move it to its real page and take it off this one.

