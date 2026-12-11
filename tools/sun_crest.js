/**
 * Draws the sun emblem for the home map and writes it to public/assets.
 * Run:  node tools/sun_crest.js
 *
 * The emblem is our own drawing of the traditional solar plexus (Manipura) symbol: an eight-petal lotus
 * around a circle with a downward triangle, a bud on a stem in the middle, and a burst of fine rays.
 * It is drawn twice, a hair apart, through a filter that roughens the lines like ink on textured paper.
 * It writes two pictures: sun-crest.svg (petals, circle and rays), which the page turns slowly, and
 * sun-crest-center.svg (the triangle and the bud inside it), which the page keeps still. See .dm-crest in app/globals.css.
 */
const fs = require("node:fs");
const path = require("node:path");

const SIZE = 440, CX = SIZE / 2, CY = SIZE / 2, K = 0.9, f = (v) => v.toFixed(1);
const P = (r, a) => `${f(CX + Math.cos(a) * r * K)} ${f(CY + Math.sin(a) * r * K)}`;
const L = (r1, r2, a, o, w) => `<line x1="${P(r1, a).replace(' ', '" y1="')}" x2="${P(r2, a).replace(' ', '" y2="')}" opacity="${o}"${w ? ` stroke-width="${w}"` : ''}/>`;
const dot = (r, a, size, o) => { const [x, y] = P(r, a).split(' '); return `<circle cx="${x}" cy="${y}" r="${size * K}" fill="#fff0c8" fill-opacity="${o}" stroke="none"/>`; };
const XY = (dx, dy) => `${f(CX + dx * K)} ${f(CY + dy * K)}`;
let s = `<defs>
<radialGradient id="sg"><stop offset="0" stop-color="#fff6dc" stop-opacity=".13"/><stop offset=".35" stop-color="#ffdf9a" stop-opacity=".08"/><stop offset="1" stop-color="#f3c878" stop-opacity="0"/></radialGradient>
<radialGradient id="flare"><stop offset="0" stop-color="#fff6dc" stop-opacity=".8"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>
<filter id="sunTex" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="7" result="wob"/><feDisplacementMap in="SourceGraphic" in2="wob" scale="2.2" result="moved"/><feTurbulence type="fractalNoise" baseFrequency="1.26" numOctaves="2" seed="5" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 3.2 -1.05" result="m"/><feComposite in="moved" in2="m" operator="in" result="inked"/><feGaussianBlur in="inked" stdDeviation="0.55" result="bloom"/><feMerge><feMergeNode in="bloom"/><feMergeNode in="inked"/><feMergeNode in="inked"/></feMerge></filter>
<filter id="speck" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8 1.3" numOctaves="3" seed="11" result="n"/><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .75  0 0 0 3.4 -1.55" result="gold"/><feComposite in="gold" in2="SourceGraphic" operator="in"/></filter>
<radialGradient id="speckFade"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
s += `<circle cx="${CX}" cy="${CY}" r="${150 * K}" fill="url(#sg)" stroke="none"/>`;
s += `<circle cx="${CX}" cy="${CY}" r="${140 * K}" fill="url(#speckFade)" stroke="none" filter="url(#speck)" opacity=".13"/>`;
// soft cross flare
s += `<ellipse cx="${CX}" cy="${CY}" rx="${230 * K}" ry="${1.6 * K}" fill="url(#flare)" stroke="none" opacity=".2"/><ellipse cx="${CX}" cy="${CY}" rx="${1.6 * K}" ry="${190 * K}" fill="url(#flare)" stroke="none" opacity=".2"/>`;
// fans of fine rays in the gaps between petals
for (let k = 0; k < 8; k++) { const g = -Math.PI / 2 + (k + .5) * Math.PI / 4; for (let j = -4; j <= 4; j++) s += L(55, 96 - Math.abs(j) * 5 + (j % 2 ? -6 : 0), g + j * .042, j % 2 ? .4 : .65, .45); }
for (let k = 0; k < 128; k++) { const a = -Math.PI / 2 + k * Math.PI / 64, r2 = k % 16 === 0 ? 214 : k % 8 === 0 ? 190 : k % 4 === 0 ? 168 : k % 2 === 0 ? 150 : 136;
  if (k % 32 === 0) continue; s += L(112, r2, a, k % 8 === 0 ? .75 : k % 2 === 0 ? .5 : .32, k % 8 === 0 ? .7 : .45); if (k % 16 === 8) s += dot(196, a, 1.2, .9); if (k % 8 === 4) s += L(174, 182, a, .6, .45); }
for (const [r, d, o] of [[110, '5 3 1 3', .55], [128, '0.8 3.4', .6], [158, '14 6 2 6', .3]]) s += `<circle cx="${CX}" cy="${CY}" r="${r * K}" stroke-dasharray="${d}" opacity="${o}"/>`;
// eight petals: wide at the base, drawn out to a long fine point
const petal = (a, r0, r1, w) => `M${P(r0, a - w)}C${P(r0 + (r1 - r0) * .55, a - w * 1.25)} ${P(r0 + (r1 - r0) * .5, a - w * .12)} ${P(r1, a)}C${P(r0 + (r1 - r0) * .5, a + w * .12)} ${P(r0 + (r1 - r0) * .55, a + w * 1.25)} ${P(r0, a + w)}`;
for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + k * Math.PI / 4, main = k % 2 === 0; s += `<path d="${petal(a, 53, main ? 104 : 96, Math.PI / 8 * .92)}" fill="#f3dfb4" fill-opacity=".07" stroke-width="1"/>`;
  for (const j of [-3, -2, -1, 1, 2, 3]) s += `<path d="M${P(57, a + j * .085)}Q${P(74, a + j * .08)} ${P(main ? 90 : 84, a + j * .012)}" opacity=".4" stroke-width=".45"/>`;
  s += main ? dot(k % 4 === 0 ? 116 : 122, a, 1.8, 1) + (k % 4 === 0 ? dot(128, a, 1.1, .9) + L(134, 150, a, .6) + `<path d="M${P(156, a)}L${P(160, a - .014)}L${P(164, a)}L${P(160, a + .014)}Z" fill="#fff0c8" stroke="none"/>` : L(108, 116, a, .7)) : dot(106, a, 1.3, .95); }
// circle, with a small flame crown inside the top
s += `<circle cx="${CX}" cy="${CY}" r="${52 * K}" stroke-width="1.5"/><circle cx="${CX}" cy="${CY}" r="${48.5 * K}" opacity=".45"/>`;
s += `<path d="M${XY(-9, -50)}Q${XY(-3, -55)} ${XY(0, -63)}Q${XY(3, -55)} ${XY(9, -50)}" opacity=".9"/><path d="M${XY(-18, -48)}Q${XY(-12, -52)} ${XY(-11, -58)}M${XY(18, -48)}Q${XY(12, -52)} ${XY(11, -58)}" opacity=".6"/>`;
s += `<clipPath id="inCircle"><circle cx="${CX}" cy="${CY}" r="${50 * K}"/></clipPath>`;
for (let i = -12; i <= 12; i++) { const o = i * 4.4 * K; s += `<line clip-path="url(#inCircle)" x1="${f(CX - 60 + o)}" y1="${f(CY - 60)}" x2="${f(CX + 60 + o)}" y2="${f(CY + 60)}" opacity=".28" stroke-width=".4"/><line clip-path="url(#inCircle)" x1="${f(CX + 60 + o)}" y1="${f(CY - 60)}" x2="${f(CX - 60 + o)}" y2="${f(CY + 60)}" opacity=".16" stroke-width=".4"/>`; }
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
for (let i = 0; i < 620; i++) { const r = 56 + Math.pow(rnd(), 1.7) * 150, a = rnd() * Math.PI * 2; s += dot(r, a, .35 + rnd() * .5, .25 + rnd() * .55); }
for (let i = 0; i < 90; i++) { const r = 114 + rnd() * 90, a = rnd() * Math.PI * 2, len = 3 + rnd() * 9; s += L(r, r + len, a, .3 + rnd() * .3, .4); }
for (const r of [60, 64, 68]) s += `<circle cx="${CX}" cy="${CY}" r="${r * K}" stroke-dasharray="${r === 64 ? '1 2' : '6 2 1 2'}" opacity=".3" stroke-width=".4"/>`;
// downward triangle, an arc above it, and a bud on a stem inside
const tri = (r) => `M${P(r, Math.PI / 2)}L${P(r, -Math.PI / 6)}L${P(r, Math.PI * 7 / 6)}Z`;
// The triangle and what is inside it go into their own picture, which stays still while the rest turns.
let c = `<path d="${tri(51)}" fill="#241a33" fill-opacity=".45" stroke="none"/><path d="${tri(51)}" fill="#f3dfb4" fill-opacity=".1" stroke-width="1.3"/><path d="${tri(43)}" opacity=".4" stroke-width=".5"/>`;
s += `<path d="M${P(48, -Math.PI / 6 - .12)}Q${XY(0, -40)} ${P(48, Math.PI * 7 / 6 + .12)}" opacity=".6"/>`;
c += `<path d="M${XY(0, -17)}C${XY(7, -8)} ${XY(8, 2)} ${XY(0, 9)}C${XY(-8, 2)} ${XY(-7, -8)} ${XY(0, -17)}Z" fill="#fff0c8" fill-opacity=".25"/><path d="M${XY(0, 9)}L${XY(0, 46)}M${XY(0, 14)}C${XY(-10, 8)} ${XY(-15, -2)} ${XY(-13, -10)}M${XY(0, 14)}C${XY(10, 8)} ${XY(15, -2)} ${XY(13, -10)}M${XY(-22, -22)}L${XY(0, 9)}L${XY(22, -22)}" opacity=".55"/>` + dot(0, 0, 0, 0);
c += `<circle cx="${CX}" cy="${f(CY - 4 * K)}" r="${2 * K}" fill="#fffaf0" stroke="none"/>`;

// stroke widths above were tuned in screen pixels; convert them to drawing units
const toUnits = (markup) => markup.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(Number(w) * 0.675).toFixed(2)}"`);
s = toUnits(s);
c = toUnits(c);
const defsEnd = s.indexOf("</defs>") + "</defs>".length;
const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" fill="none" stroke="#e6cf9f" stroke-width="0.6">${s.slice(0, defsEnd)}`;
const twice = `<use href="#art" transform="translate(0.75 0.55)" opacity="0.38"/></svg>\n`;
const write = (name, art) => { const out = path.join(__dirname, "..", "public", "assets", name); const svg = `${open}<g id="art" filter="url(#sunTex)">${art}</g>${twice}`; fs.writeFileSync(out, svg); console.log(`wrote ${out} (${svg.length} bytes)`); };
write("sun-crest.svg", s.slice(defsEnd)); // everything that turns
write("sun-crest-center.svg", c); // the triangle, which stays still
