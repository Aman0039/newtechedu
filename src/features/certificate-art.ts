/** The New Tech certificate as one self-contained SVG. The page sample, the dialog and the download all use it. */
export interface CertificateFace { number: string; name: string; course: string; issued: string }
export interface CertificateFont { family: string; weight: number; base64: string }
export const certificateFonts = [["Quicksand", 700, "quicksand-700"], ["Mukta", 400, "mukta-400"], ["Mukta", 600, "mukta-600"]] as const;

const WIDTH = 1120, HEIGHT = 792, LEFT = 350, ROOM = 690;
/** Sheet text goes into markup, so it is always escaped. Control characters would make the file unreadable. */
const safe = (text: string) => text.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
/** Long names and courses get smaller instead of running off the paper. */
const fit = (text: string, largest: number) => Math.min(largest, Math.floor(ROOM / [...text].reduce((sum, char) => sum + (/[A-ZMWmw]/.test(char) ? 0.8 : char === " " ? 0.3 : 0.6), 0.01)));
const line = (y: number, text: string, size: number, fill: string, more = "", x = LEFT) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${safe(text)}</text>`;
const BRAND = 'font-family="Quicksand, sans-serif" font-weight="700"', STRONG = 'font-weight="600"';

const scallops = Array.from({ length: 24 }, (_, at) => { const turn = (at * Math.PI) / 12; return `<circle cx="${(Math.cos(turn) * 62).toFixed(1)}" cy="${(Math.sin(turn) * 62).toFixed(1)}" r="10"/>`; }).join("");
const seal = `<g transform="translate(232 640)"><g fill="#b45309"><path d="M-40 40l-14 84 32-16 18 28 14-90zM40 40l14 84-32-16-18 28-14-90z"/></g><g fill="#fbbf24">${scallops}<circle r="64"/></g><circle r="53" fill="none" stroke="#92400e" stroke-width="2"/><path d="M-22 1l15 15 29-32" fill="none" stroke="#1c1917" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`;

export function certificateSvg(face: CertificateFace, { host, fonts = [], checked }: { host: string; fonts?: CertificateFont[]; /** The day it was checked. Without it the paper is marked as a sample. */ checked?: string }) {
  const faces = fonts.map((font) => `@font-face{font-family:"${font.family}";font-weight:${font.weight};src:url(data:font/woff2;base64,${font.base64}) format("woff2")}`).join("");
  const name = face.name || "Name not recorded", course = face.course || "Not recorded";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="Mukta, sans-serif"><title>${safe(`New Tech certificate ${face.number}, ${name}`)}</title><style>${faces}</style>`
    + `<rect width="${WIDTH}" height="${HEIGHT}" fill="#fffdf8"/><rect x="286" y="28" width="806" height="736" fill="none" stroke="#fbbf24" stroke-width="2"/><rect width="270" height="${HEIGHT}" fill="#1c1917"/><rect x="270" width="6" height="${HEIGHT}" fill="#fbbf24"/>`
    + `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M72 500V120L198 500V120" stroke="#0e4a5c" stroke-width="50"/><path d="M72 500V120L198 500V120" stroke="#22d3ee" stroke-width="22"/><path d="M72 500V120L198 500V120" stroke="#cffafe" stroke-width="2.5" stroke-dasharray="1 13"/></g>${[[72, 500], [72, 120], [198, 500], [198, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="#fff"/>`).join("")}`
    + line(106, "New Tech", 38, "#1c1917", BRAND) + line(138, "Computer Education Center, Daudnagar, Bihar", 21, "#57534e")
    + line(252, "Certificate", 86, "#1c1917", `${BRAND} letter-spacing="-1.5"`)
    + line(318, "Awarded to", 24, "#57534e") + line(384, name, fit(name, 58), "#155e75", BRAND) + `<path d="M${LEFT} 410h${ROOM}" stroke="#d6d3d1" stroke-width="2"/>`
    + line(458, "for the course", 24, "#57534e") + line(510, course, fit(course, 42), "#1c1917", BRAND)
    + line(600, "Certificate number", 20, "#57534e", "", LEFT) + line(634, face.number, 28, "#1c1917", STRONG, LEFT) + line(600, "Issue date", 20, "#57534e", "", 680) + line(634, face.issued, 28, "#1c1917", STRONG, 680)
    + line(704, checked ? `Digital copy. Matched with New Tech’s records on ${checked}.` : "Sample only", 19, "#57534e", "", LEFT) + line(732, `Check any certificate at ${host}/verify-certificate`, 19, "#155e75", STRONG, LEFT)
    + seal + "</svg>";
}
