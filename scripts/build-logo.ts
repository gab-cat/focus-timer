// Draws assets/logo.svg: the Focus Timer app icon, an hourglass.
//
// One family with Smart Sign (a fountain-pen nib) and Voice Notes (a voice
// note): a single real object, large and solid white, its working parts cut
// out, on a squircle tile in the app's accent. The tile is a superellipse
// (n = 5) on Apple's 824 px icon grid, lighter at the top, with a soft shadow
// and a faint inner edge. Focus Timer's accent is #149e65.
//
// Run: bun run logo   (then `bun run icons` to rebuild the iconset and site icons)
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

const TOP = "#23b87b"; // tile gradient, a little lighter than the accent
const BOTTOM = "#0a5a3a"; // and darker below

const C = 512;
const R = 412; // half of the 824 px icon body
const N = 5;

function squircle(): string {
	const pts: string[] = [];
	const steps = 360;
	for (let i = 0; i < steps; i++) {
		const t = (i / steps) * Math.PI * 2;
		const c = Math.cos(t);
		const s = Math.sin(t);
		const x = C + R * Math.sign(c) * Math.abs(c) ** (2 / N);
		const y = C + R * Math.sign(s) * Math.abs(s) ** (2 / N);
		pts.push(`${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`);
	}
	return `${pts.join(" ")} Z`;
}

// ── Glyph ───────────────────────────────────────────────────────────────────
// White draws, black cuts (an SVG luminance mask).

const glass =
	"M326 236 L698 236 C698 392 578 456 548 512 C578 568 698 632 698 788 L326 788 C326 632 446 568 476 512 C446 456 326 392 326 236 Z";
const glyph = [
	// The glass, hollowed out to an outline that is thicker at the sides.
	`<path d="${glass}" fill="#fff"/>`,
	`<path d="${glass}" fill="#000" transform="translate(512 512) scale(.78 .86) translate(-512 -512)"/>`,
	// Sand left in the top bulb, the falling stream, and the pile below.
	`<path d="M390 384 L634 384 C610 440 540 470 512 500 C484 470 414 440 390 384 Z" fill="#fff"/>`,
	`<path d="M512 500 L512 690" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`,
	`<path d="M380 742 Q512 590 644 742 Z" fill="#fff"/>`,
	// Top and bottom caps.
	`<rect x="280" y="180" width="464" height="60" rx="24" fill="#fff"/>`,
	`<rect x="280" y="784" width="464" height="60" rx="24" fill="#fff"/>`,
].join("\n");

// ── SVG ─────────────────────────────────────────────────────────────────────

const shape = squircle();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
<defs>
<clipPath id="ft-clip"><path d="${shape}"/></clipPath>
<filter id="ft-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>
<linearGradient id="ft-bg" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="924"><stop offset="0" stop-color="${TOP}"/><stop offset="1" stop-color="${BOTTOM}"/></linearGradient>
<mask id="ft-glyph" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
<rect width="1024" height="1024" fill="#000"/>
${glyph}
</mask>
</defs>
<path d="${shape}" transform="translate(0 10)" fill="#000" opacity=".28" filter="url(#ft-shadow)"/>
<path d="${shape}" fill="url(#ft-bg)"/>
<g clip-path="url(#ft-clip)"><path d="${shape}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="6"/></g>
<rect width="1024" height="1024" fill="#fff" mask="url(#ft-glyph)"/>
</svg>
`;

const out = join(ROOT, "assets", "logo.svg");
await writeFile(out, svg);
console.log(`Wrote ${out}`);
