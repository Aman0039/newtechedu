// New Tech's own drawings for the study guide. All vector, so they stay sharp in print and at any zoom.
export const C = { ink: "#1c1917", ink2: "#292524", line: "#44403c", mute: "#78716c", paper: "#fafaf9", stone: "#e7e5e4", cyan: "#22d3ee", pale: "#cffafe", teal: "#155e75", gold: "#fbbf24", white: "#fff" };
const svg = (w, h, body, cls = "", top = 0) => `<svg class="${cls}" viewBox="0 ${top} ${w} ${h}" xmlns="http://www.w3.org/2000/svg" fill="none">${body}</svg>`;
const r = (x, y, w, h, fill, rx = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
const c = (x, y, rad, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" ${more}/>`;
const p = (d, stroke, w = 2, more = "") => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const t = (x, y, text, size = 9, fill = C.ink, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="Mukta" ${more}>${text}</text>`;
const B = 'font-weight="600"', END = 'text-anchor="end"', MID = 'text-anchor="middle"', Q = 'style="font-family:Quicksand;font-weight:700"';
const g = (x, y, body, more = "") => `<g transform="translate(${x} ${y}) ${more}">${body}</g>`;
const bars = (x, y, widths, fill, gap = 9, h = 3.5) => widths.map((w, i) => r(x, y + i * gap, w, h, fill, 1.7)).join("");

export const mark = (size, tile = C.ink) => `<svg width="${size}" height="${size}" viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg"><rect width="34" height="34" rx="9" fill="${tile}"/><path d="M9 24V10l16 14V10" fill="none" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="24" r="2.8" fill="#fff"/><circle cx="25" cy="10" r="2.8" fill="#fff"/></svg>`;

/* ---------- Course screens: what a student actually has in front of them ---------- */
const W = 380, H = 214;
const win = (x, y, w, h, bar, title, body) => g(x, y, `${r(3, 5, w, h, "#00000026", 7)}${r(0, 0, w, h, C.white, 7)}<path d="M0 7a7 7 0 0 1 7-7h${w - 14}a7 7 0 0 1 7 7v11H0z" fill="${bar}"/>${t(9, 13, title, 8.5, C.white, B)}${[0, 1, 2].map((i) => c(w - 10 - i * 9, 9, 2.4, "#ffffff99")).join("")}${body}`);

const sheet = (x, y) => {
  const cw = [22, 78, 46, 46, 46], rows = [["", "A", "B", "C", "D"], ["1", "Student", "Theory", "Practical", "Total"], ["2", "Roll no. 1", "62", "85", "147"], ["3", "Roll no. 2", "71", "78", "149"], ["4", "Roll no. 3", "58", "91", "149"], ["5", "Roll no. 4", "80", "74", "154"], ["6", "Average", "67.75", "82", "149.75"]];
  let out = "";
  rows.forEach((row, i) => { let left = 0; row.forEach((cell, j) => { const head = i === 0 || j === 0; out += r(left, i * 17, cw[j], 17, head ? "#f1f5f4" : i === 6 ? "#dcfce7" : C.white, 0, 'stroke="#d6d3d1" stroke-width=".6"') + t(j > 1 && !head ? left + cw[j] - 5 : left + 5, i * 17 + 12, cell, 8.5, head ? C.mute : C.ink, `${i === 1 || i === 6 ? B : ""} ${j > 1 && !head ? END : ""}`); left += cw[j]; }); });
  return g(x, y, out + r(192, 34, 46, 17, "none", 0, 'stroke="#15803d" stroke-width="1.8"'));
};
const doc = (x, y, w, h) => g(x, y, r(0, 0, w, h, C.white, 2, 'stroke="#e7e5e4"') + t(12, 22, "Application for leave", 10, C.ink, Q) + bars(12, 34, [w - 34, w - 26, w - 60], "#d6d3d1") + bars(12, 68, [w - 30, w - 24, w - 28, w - 80], "#e7e5e4"));

const screens = {
  "ADCA+": [C.ink, win(22, 24, 180, 150, "#1d4ed8", "Word", r(0, 18, 180, 132, "#f5f5f4") + doc(24, 28, 132, 122)) + win(150, 52, 208, 130, "#15803d", "Excel", `<svg x="0" y="18" width="208" height="112" viewBox="0 0 208 112">${sheet(0, 0)}</svg>`) + win(96, 128, 196, 100, C.teal, "TallyPrime", r(0, 18, 196, 82, "#f0f9ff") + ["Create", "Vouchers", "Day Book", "Balance Sheet"].map((m, i) => (i === 1 ? r(48, 24 + i * 14, 100, 14, C.gold, 2) : "") + t(98, 34 + i * 14, m, 9, C.ink, `${MID} ${i === 1 ? B : ""}`)).join(""))],
  DCA: ["#bbf7d0", win(36, 24, 330, 210, "#15803d", "Marks.xlsx", r(0, 18, 330, 22, "#f1f5f4") + r(8, 22, 40, 14, C.white, 2) + t(13, 32, "D2", 8.5) + r(54, 22, 266, 14, C.white, 2) + t(60, 32, "=B2+C2", 9, "#15803d", B) + sheet(8, 48)) + p("M284 122l0 17 4.500-4 3.200 7.500 3-1.300-3.200-7.300 6 0z", C.white, 1, `style="fill:${C.ink}"`)],
  "Tally & GST": [C.teal, win(26, 22, 330, 210, "#0f3f50", "TallyPrime", r(0, 18, 330, 192, "#fefce8") + r(0, 18, 330, 20, "#fde68a") + t(9, 32, "Sales", 10, C.ink, B) + t(321, 32, "Accounting Voucher Creation", 8.5, C.ink, END)
    + t(9, 54, "Party A/c name:") + t(84, 54, "Cash", 9, C.ink, B) + p("M8 62h314M8 78h314", "#d6b85a", 0.7) + t(9, 73, "Name of Item", 8.5, C.ink, B) + t(190, 73, "Quantity", 8.5, C.ink, `${B} ${END}`) + t(250, 73, "Rate", 8.5, C.ink, `${B} ${END}`) + t(321, 73, "Amount", 8.5, C.ink, `${B} ${END}`)
    + t(9, 93, "Keyboard") + t(190, 93, "2 Nos", 9, C.ink, END) + t(250, 93, "500.00", 9, C.ink, END) + t(321, 93, "1,000.00", 9, C.ink, END) + t(22, 113, "Output CGST 9%", 9, C.ink, 'font-style="italic"') + t(321, 113, "90.00", 9, C.ink, END) + t(22, 129, "Output SGST 9%", 9, C.ink, 'font-style="italic"') + t(321, 129, "90.00", 9, C.ink, END) + r(236, 141, 88, 20, C.gold, 2) + t(228, 155, "Total", 9.5, C.ink, `${B} ${END}`) + t(320, 155, "₹ 1,180.00", 10.5, C.ink, `${B} ${END}`))],
  DTP: ["#fbcfe8", win(24, 22, 336, 210, C.ink, "Poster design", r(0, 18, 336, 192, "#57534e") + r(0, 18, 26, 192, C.ink2) + [0, 1, 2, 3, 4, 5].map((i) => r(7, 28 + i * 21, 12, 12, i === 1 ? C.cyan : "#78716c", 3)).join("")
    + g(82, 28, r(0, 0, 128, 180, "#7c2d12") + `<g transform="translate(13 34) scale(.8)">` + c(64, 92, 60, "#ea580c") + c(64, 92, 42, "#f59e0b") + c(64, 92, 24, "#fde68a") + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="64" cy="42" rx="9" ry="19" fill="#fef3c7" transform="rotate(${a} 64 92)"/>`).join("") + "</g>" + t(64, 24, "शुभ दीपावली", 16, C.white, `${MID} ${B}`) + r(-4, 6, 136, 26, "none", 0, 'stroke="#22d3ee" stroke-width="1.2"') + [[-4, 6], [132, 6], [-4, 32], [132, 32]].map(([a, b]) => r(a - 2.5, b - 2.5, 5, 5, C.white, 0, 'stroke="#22d3ee"')).join(""))
    + r(262, 18, 74, 192, C.ink2) + t(270, 34, "Colours", 8.500, C.stone) + ["#7c2d12", "#ea580c", "#f59e0b", "#fde68a", "#fbcfe8", "#22d3ee", "#155e75", "#fff"].map((f, i) => r(270 + (i % 4) * 15, 41 + Math.floor(i / 4) * 15, 12, 12, f, 2)).join("") + t(270, 88, "Layers", 8.5, C.stone) + ["Heading", "Diya flower", "Background"].map((n, i) => r(268, 94 + i * 17, 62, 14, i ? "#44403c" : C.teal, 2) + t(273, 104 + i * 17, n, 7.5, C.white)).join(""))],
  GST: ["#fde68a", g(48, 22, r(4, 6, 196, 220, "#00000022", 3) + r(0, 0, 196, 220, C.white, 3) + t(14, 26, "Tax Invoice", 15, C.ink, Q) + t(182, 20, "Sample", 8, C.mute, END) + t(14, 44, "HSN", 8, C.mute) + t(60, 44, "Item", 8, C.mute) + t(182, 44, "Value", 8, C.mute, END) + p("M14 49h168M14 69h168", C.stone, 0.8) + t(14, 62, "8443") + t(60, 62, "Printer") + t(182, 62, "2,500.00", 9, C.ink, END) + t(60, 86, "IGST 18%") + t(182, 86, "450.00", 9, C.ink, END) + r(56, 96, 130, 22, C.ink, 3) + t(63, 111, "Total", 9.5, C.white, B) + t(180, 111, "₹ 2,950.00", 10.5, C.white, `${B} ${END}`) + bars(14, 136, [90, 120, 70], C.stone, 11))
    + p("M256 108h26m-8-7l8 7-8 7", C.ink, 2.6) + g(294, 62, r(0, 0, 66, 88, C.teal, 6) + t(33, 24, "Return", 9, C.pale, MID) + t(33, 44, "GSTR-1", 12, C.white, `${MID} ${B}`) + c(33, 65, 11, C.cyan) + p("M28 65l4 4 7-8", C.ink, 2.4))],
  CCC: [C.pale, g(54, 18, r(0, 0, 104, 214, C.ink, 15) + r(5, 6, 94, 202, C.white, 11) + r(5, 26, 94, 60, C.teal) + t(52, 21, "9:41", 7.5, C.ink, MID) + c(52, 47, 12, C.cyan) + p("M46.500 47l4 4 7-8", C.ink, 2.6) + t(52, 76, "Payment sent", 9.5, C.white, `${MID} ${B}`) + t(52, 112, "₹ 250", 21, C.ink, `${MID} ${Q}`) + t(52, 128, "Electricity bill", 8.500, C.mute, MID) + r(16, 142, 72, 20, C.stone, 10) + t(52, 155, "Get receipt", 8.5, C.ink, `${MID} ${B}`))
    + win(182, 44, 170, 126, C.ink, "Inbox", [["Your exam date", "New Tech"], ["Photos from Sunday", "Family"], ["You won ₹25,00,000!!", "Unknown sender"]].map(([a, b], i) => (i === 2 ? r(0, 87, 170, 39, "#fee2e2") : "") + c(18, 36 + i * 35, 8, [C.cyan, C.gold, "#dc2626"][i]) + t(33, 34 + i * 35, a, 9.5, C.ink, B) + t(33, 46 + i * 35, b, 8, C.mute) + (i === 2 ? t(162, 116, "Scam", 9, "#b91c1c", `${B} ${END}`) : "") + (i ? "" : p("M8 53h154", C.stone, 0.8))).join(""))],
  "MS Office": ["#fed7aa", win(20, 26, 218, 158, "#c2410c", "PowerPoint", r(0, 18, 218, 140, "#f5f5f4") + r(16, 28, 186, 112, C.white, 2, 'stroke="#e7e5e4"') + t(28, 47, "Monthly sales", 13, C.ink, Q) + [30, 42, 36, 54, 66].map((h, i) => r(30 + i * 33, 128 - h, 21, h, i === 4 ? "#c2410c" : "#fdba74", 2)).join("") + p("M26 128h166", C.stone, 1)) + win(196, 70, 164, 160, "#1d4ed8", "Mail merge", t(14, 42, "Dear", 10.5) + r(37, 31, 54, 15, "#dbeafe", 2) + t(41, 42, "«Name»", 10.5, "#1d4ed8", B) + t(14, 62, "Your exam is on", 10.5) + r(84, 51, 50, 15, "#dbeafe", 2) + t(88, 62, "«Date»", 10.5, "#1d4ed8", B) + bars(14, 78, [130, 118, 134, 60], C.stone, 10))],
  Typing: [C.stone, (() => {
    const rows = ["QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,./"], home = "ASDFJKL;"; let out = r(22, 84, 336, 150, C.ink, 12);
    rows.forEach((row, i) => [...row].forEach((k, j) => { const x = 34 + [0, 8, 20][i] + j * 30, on = home.includes(k), lit = k === "F" || k === "J"; out += r(x, 96 + i * 32, 26, 28, on ? (lit ? C.cyan : C.pale) : "#44403c", 5) + t(x + 13, 114 + i * 32, k, 11, on ? C.ink : C.white, `${MID} ${B}`) + (lit ? r(x + 9, 120 + i * 32, 8, 1.8, C.ink, 1) : ""); }));
    return out + r(108, 194, 160, 24, "#44403c", 5) + r(22, 16, 336, 56, C.white, 8) + t(38, 39, "asdf jkl; asdf", 15, C.ink) + t(121, 39, "jkl;", 15, "#a8a29e") + r(117, 26, 1.6, 17, "#0891b2") + t(38, 61, "अभ्यास से गति बढ़ती है", 13, C.teal, B) + t(344, 39, "Lesson 1", 9, C.mute, END);
  })()],
};
export const courseArt = (name) => { const [bg, body] = screens[name]; return svg(W, H, r(0, 0, W, H, bg) + body, "art"); };

/* ---------- Things that appear in several pictures ---------- */
const page = bars(-12, -12, [24, 18, 22], "#a8a29e", 7, 3) + r(-12, 11, 24, 11, C.cyan, 3);
const phone = (x, y, s = 1, screen = page) => g(x, y, r(-19, -36, 38, 72, "#0c0a09", 7) + r(-16, -30, 32, 58, C.white, 3) + r(-12, -25, 24, 7, C.stone, 3) + screen, `scale(${s})`);
const laptop = (x, y, s = 1, screen = C.pale) => g(x, y, r(-32, -26, 64, 42, "#0c0a09", 4) + r(-28, -22, 56, 34, screen, 2) + bars(-20, -14, [28, 38, 22], C.teal, 8, 3) + `<path d="M-41 16h82l-5 8h-72z" fill="#a8a29e"/>`, `scale(${s})`);
const router = (x, y, s = 1) => g(x, y, p("M-20-2v-32M20-2v-32", "#d6d3d1", 4) + r(-34, -4, 68, 22, C.white, 6) + [-20, -10, 0].map((i) => c(i, 7, 2.6, C.cyan)).join("") + c(20, 7, 2.6, C.gold) + p("M-8-24a11 11 0 0 1 16 0M-14-31a20 20 0 0 1 28 0", C.cyan, 2.6), `scale(${s})`);
const tower = (x, y, s = 1) => g(x, y, p("M0-44L-18 34M0-44L18 34M-7-14H7M-11 4H11M-15 20H15M-7-14L11 4M7-14L-11 4M-11 4L15 20M11 4L-15 20", "#d6d3d1", 2.4) + c(0, -46, 4.5, C.gold) + p("M-11-56a16 16 0 0 0 0 20M11-56a16 16 0 0 1 0 20M-19-63a27 27 0 0 0 0 34M19-63a27 27 0 0 1 0 34", C.cyan, 2.4), `scale(${s})`);
const server = (x, y, s = 1) => g(x, y, r(-30, -46, 60, 92, "#0c0a09", 6) + [0, 1, 2, 3].map((i) => r(-24, -39 + i * 21, 48, 16, "#44403c", 3) + c(-16, -31 + i * 21, 2.4, C.cyan) + c(-8, -31 + i * 21, 2.4, i % 2 ? C.gold : C.cyan) + r(2, -33 + i * 21, 17, 3, "#78716c", 1.5)).join(""), `scale(${s})`);
const globe = (x, y, s = 1) => g(x, y, c(0, 0, 36, C.teal) + `<g stroke="${C.cyan}" stroke-width="2"><circle r="36"/><ellipse rx="15" ry="36"/><path d="M-36 0h72M-31-18h62M-31 18h62"/></g>`, `scale(${s})`);
const packet = (x, y) => r(x - 7, y - 7, 14, 14, C.gold, 3);

/* ---------- Cover: the New Tech "N" as a network, with one chapter at each corner ---------- */
export const coverArt = () => svg(595, 470, `${p("M92 400V96L503 400V96", "#0e4a5c", 54)}${p("M92 400V96L503 400V96", C.cyan, 26)}${p("M92 400V96L503 400V96", "#cffafe", 2, 'stroke-dasharray="1 13"')}${packet(92, 250)}${packet(230, 198)}${packet(371, 302)}${packet(503, 236)}${[[92, 400, 1], [92, 96, 2], [503, 400, 3], [503, 96, 4]].map(([x, y, n]) => c(x, y, 31, C.white) + t(x, y + 9, n, 27, C.ink, `${MID} ${Q}`)).join("")}`, "cover-art");

/* ---------- Chapter openers ---------- */
const sea = `<path d="M0 330C120 300 190 350 300 336s200-26 295-6v190H0z" fill="${C.teal}"/><path d="M0 402c120-22 200 20 320 6s190-22 275-4v116H0z" fill="#0e4a5c"/>`;
export const internetArt = () => svg(595, 520, `${sea}
  ${p("M84 214C130 120 176 118 206 158S268 236 316 176", C.cyan, 5)}${p("M316 176C352 250 300 330 210 372S120 470 268 462 420 372 470 268", C.cyan, 5)}${p("M470 212C456 96 210 24 84 150", C.gold, 3, 'stroke-dasharray="2 10"')}
  ${phone(84, 214, 1.35)}${router(206, 166, 1.15)}${tower(316, 176, 1.3)}${globe(212, 398, 1.25)}${server(470, 246, 1.45)}${packet(148, 130)}${packet(338, 284)}${packet(330, 446)}${packet(420, 372)}
  ${[[84, 282, "Your device"], [206, 208, "Router"], [306, 404, "The world"], ].map(([x, y, s]) => t(x, y, s, 15, C.white, `${MID} ${B}`)).join("")}${t(362, 196, "Provider", 15, C.white, B)}${t(521, 252, "Server", 15, C.white, B)}${t(250, 52, "The page comes back in packets", 14, C.gold, `${MID} ${B}`)}`, "opener-art");
/** The same scene for the home page, where scrolling moves the packet (see site/internet-journey.tsx). As drawn here it is the finished picture: everything lit and the page on the phone. */
export const journeyArt = () => {
  const legs = ["M84 214C130 120 176 118 206 158", "M206 158C236 198 268 236 316 176", "M316 176C352 250 300 330 210 372S120 470 268 462 420 372 470 268"], back = "M470 212C456 96 210 24 84 150";
  const drawn = (d, stroke, w) => p(d, stroke, w, 'data-leg="" pathLength="1" stroke-dasharray="1 2"'), dots = 'stroke-dasharray="2 10"';
  const halo = (x, y, rad, more = 'data-halo=""') => c(x, y, rad, C.cyan, `opacity=".16" ${more}`);
  const piece = (x, y, name) => `<g ${name}="" transform="translate(${x} ${y})">${r(-10, -10, 20, 20, C.gold, 5, `stroke="${C.ink}" stroke-width="2.5"`)}</g>`;
  return svg(595, 470, `${sea}${halo(84, 214, 62, "")}${halo(206, 158, 51)}${halo(316, 160, 59)}${halo(470, 246, 80)}
  ${legs.map((d) => p(d, "#4d8697", 3)).join("")}${legs.map((d) => drawn(d, C.cyan, 5)).join("")}${p(back, "#8a6f2c", 3, dots)}<mask id="journey-back" maskUnits="userSpaceOnUse" x="0" y="0" width="595" height="520">${drawn(back, C.white, 12)}</mask>${p(back, C.gold, 3.5, `${dots} mask="url(#journey-back)"`)}
  ${phone(84, 214, 1.35, `<g data-page="">${page}</g>`)}${router(206, 166, 1.15)}${tower(316, 176, 1.3)}${globe(212, 398, 1.25)}${server(470, 246, 1.45)}
  ${[[84, 286, "Your phone"], [206, 210, "Router"], [316, 404, "The world"]].map(([x, y, s]) => t(x, y, s, 16, C.white, `${MID} ${B}`)).join("")}${t(346, 168, "Provider", 16, C.white, B)}${t(521, 252, "Server", 16, C.white, B)}${t(262, 54, "The page comes back in packets", 16, C.gold, `${MID} ${B}`)}
  ${piece(295, 86, "data-piece")}${piece(220, 86, "data-piece")}${piece(148, 106, "data-packet")}`, "", 26);
};
export const networkArt = () => svg(595, 520, `<ellipse cx="297" cy="300" rx="285" ry="208" fill="#0e4a5c"/><ellipse cx="297" cy="330" rx="222" ry="160" fill="#11708a"/><ellipse cx="297" cy="360" rx="160" ry="116" fill="#0891b2"/><ellipse cx="297" cy="394" rx="98" ry="70" fill="${C.pale}"/>
  ${phone(272, 392, 0.95)}${p("M296 376q9 14 0 28M305 369q14 21 0 42", C.teal, 2.6)}${c(332, 382, 8, C.ink) + r(329, 386, 5, 20, C.ink, 2.5)}${laptop(214, 312, 0.8)}${router(297, 306, 0.8)}${laptop(380, 312, 0.8)}${p("M240 311h28M327 311h26", C.gold, 3)}
  ${[[120, 330], [146, 252], [450, 252], [476, 330]].map(([x, y]) => g(x, y, r(-15, -28, 30, 44, C.white, 2) + [0, 1, 2].map((i) => r(-9, -22 + i * 12, 6, 6, C.teal, 1) + r(3, -22 + i * 12, 6, 6, i === 1 ? C.gold : C.teal, 1)).join(""))).join("")}${globe(136, 152, 0.75)}${tower(297, 142, 0.8)}${server(456, 152, 0.65)}${p("M166 146h110M318 146h112", C.gold, 3, 'stroke-dasharray="2 8"')}
  ${t(297, 446, '<tspan font-weight="600">PAN</tspan> a few metres', 13, C.ink, MID)}
  ${t(297, 261, '<tspan font-weight="600">LAN</tspan> one building', 14, C.white, MID)}${t(297, 199, '<tspan font-weight="600">MAN</tspan> one city', 14, C.white, MID)}${t(297, 78, '<tspan font-weight="600">WAN</tspan> countries and the world', 15, C.white, MID)}`, "opener-art");
export const partsArt = () => {
  const label = (x, y, tx, ty, a, b, end) => p(`M${x} ${y}L${tx} ${ty}`, C.ink, 1.6) + c(x, y, 4, C.gold, `stroke="${C.ink}" stroke-width="1.6"`) + t(tx + (end ? -6 : 6), ty + 1, a, 18, C.ink, `${Q} ${end ? END : ""}`) + t(tx + (end ? -6 : 6), ty + 16, b, 11.5, C.ink, end ? END : "");
  return svg(595, 520, r(150, 40, 300, 440, C.ink, 16) + r(162, 52, 276, 416, C.ink2, 9) + r(178, 74, 200, 262, "#0e4a5c", 5)
    + p("M194 200v70h60M226 90v40M340 190v80h-50M194 310h120M360 90v220M240 200v30h60", "#1d8aa5", 2) + r(212, 126, 78, 78, "#a8a29e", 5) + r(224, 138, 54, 54, C.stone, 3) + t(251, 171, "CPU", 16, C.ink, `${MID} ${Q}`)
    + [312, 328].map((x) => r(x, 92, 9, 142, x === 312 ? "#15803d" : "#166534", 1) + [0, 1, 2, 3, 4].map((i) => r(x + 1.500, 100 + i * 27, 6, 18, "#0c0a09", 1)).join("")).join("") + r(192, 236, 42, 24, "#0c0a09", 2) + t(213, 252, "BIOS", 9.5, C.white, `${MID} ${B}`)
    + r(178, 276, 226, 40, "#0c0a09", 5) + r(184, 282, 214, 28, "#292524", 4) + c(262, 296, 11, "#57534e") + c(330, 296, 11, "#57534e") + p("M262 288v16M254 296h16M330 288v16M322 296h16", "#a8a29e", 1.6)
    + r(178, 362, 124, 92, "#57534e", 5) + c(240, 408, 34, C.ink) + [0, 45, 90, 135].map((a) => `<path d="M240 376v64" stroke="#a8a29e" stroke-width="2" transform="rotate(${a} 240 408)"/>`).join("") + c(240, 408, 9, "#a8a29e")
    + r(322, 366, 100, 36, C.white, 4) + t(372, 389, "SSD", 14, C.ink, `${MID} ${Q}`) + r(322, 412, 100, 42, "#a8a29e", 4) + c(362, 433, 15, C.stone) + c(362, 433, 4, C.ink2)
    + r(158, 98, 10, 28, C.stone, 2) + r(158, 134, 10, 20, C.cyan, 2)
    + label(251, 146, 118, 96, "CPU", "the brain", true) + label(163, 146, 118, 170, "USB", "plug-in port", true) + label(193, 248, 118, 246, "BIOS", "starts the PC", true) + label(200, 408, 118, 408, "SMPS", "gives power", true)
    + label(332, 116, 478, 96, "RAM", "short memory") + label(392, 296, 478, 270, "GPU", "draws the screen") + label(414, 380, 478, 356, "SSD", "fast storage") + label(414, 434, 478, 434, "HDD", "large storage"), "opener-art");
};
export const omrArt = () => {
  const marks = [1, 3, 0, 2, 1, 0, 3, 2]; let rows = "";
  marks.forEach((m, i) => { const y = 92 + i * 41; rows += t(48, y + 6, i + 1, 17, C.ink, `${END} ${Q}`) + [0, 1, 2, 3].map((k) => c(88 + k * 56, y, 14, k === m && i < 7 ? C.ink : C.white, `stroke="${C.ink}" stroke-width="2"`) + t(88 + k * 56, y + 5, "ABCD"[k], 13, k === m && i < 7 ? C.white : C.ink, `${MID} ${B}`)).join(""); });
  return svg(595, 520, g(150, 42, r(8, 12, 306, 412, "#00000022", 8) + r(0, 0, 306, 412, C.white, 8) + r(0, 0, 306, 54, C.ink, 8) + r(0, 40, 306, 14, C.ink) + t(20, 34, "Answer sheet", 18, C.white, Q) + rows, "rotate(-7 153 235)")
    + g(404, 356, `<g transform="rotate(38)">${r(-13, -210, 26, 178, C.teal)}${r(-13, -210, 9, 178, "#0e4a5c")}${r(-13, -226, 26, 18, "#a8a29e")}${r(-13, -246, 26, 22, "#fca5a5", 6)}<path d="M-13-32h26L0 6z" fill="#fde68a"/><path d="M-4.500-8h9L0 6z" fill="${C.ink}"/></g>`), "opener-art");
};

/* ---------- Diagrams inside chapters ---------- */
export const topologyArt = () => {
  const node = (x, y) => c(x, y, 9, C.white, `stroke="${C.teal}" stroke-width="3"`);
  const panel = (i, name, body) => g(i * 130, 0, r(0, 0, 122, 128, "#ecfeff", 8) + body + t(61, 118, name, 13, C.ink, `${MID} ${Q}`));
  const ring = [0, 72, 144, 216, 288].map((a) => [61 + 35 * Math.sin((a * Math.PI) / 180), 53 - 35 * Math.cos((a * Math.PI) / 180)]);
  const L = (a, b) => p(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, "#0891b2", 2.4);
  const mesh = ring.flatMap((a, i) => ring.slice(i + 1).map((b) => L(a, b))).join("");
  return svg(512, 128, panel(0, "Star", ring.map((n) => L(n, [61, 53])).join("") + ring.map(([x, y]) => node(x, y)).join("") + r(50, 44, 22, 18, C.teal, 4)) + panel(1, "Bus", p("M12 54h98", "#0891b2", 4) + [24, 61, 98].map((x, i) => L([x, 54], [x, i % 2 ? 84 : 24]) + node(x, i % 2 ? 84 : 24)).join("")) + panel(2, "Ring", ring.map((a, i) => L(a, ring[(i + 1) % 5])).join("") + ring.map(([x, y]) => node(x, y)).join("")) + panel(3, "Mesh", mesh + ring.map(([x, y]) => node(x, y)).join("")), "diagram");
};
export const byteArt = () => svg(512, 84, r(0, 0, 512, 84, C.ink, 8) + t(20, 55, "A", 44, C.white, Q) + t(68, 38, "The letter A is", 12, "#d6d3d1") + t(68, 55, "stored as 1 byte", 12, "#d6d3d1") + [..."01000001"].map((b, i) => r(182 + i * 39, 20, 34, 34, b === "1" ? C.cyan : "#44403c", 5) + t(199 + i * 39, 44, b, 19, b === "1" ? C.ink : C.white, `${MID} ${Q}`)).join("") + t(182, 73, "8 bits, each one is 0 or 1", 11, "#d6d3d1"), "diagram");
export const packetsArt = () => svg(512, 92, r(0, 0, 512, 92, "#ecfeff", 8) + g(52, 46, r(-26, -32, 52, 64, C.white, 4, `stroke="${C.teal}" stroke-width="2"`) + r(-19, -25, 38, 16, C.gold, 2) + bars(-19, -2, [38, 30, 35], C.teal, 9)) + p("M86 46C150 4 200 6 256 24S380 40 424 46M86 46c64 42 140 40 190 30s100-24 148-30", "#0891b2", 2.4) + [[150, 17, 1], [262, 26, 2], [180, 78, 3], [318, 67, 4]].map(([x, y, n]) => r(x - 10, y - 10, 20, 20, C.gold, 4) + t(x, y + 5, n, 13, C.ink, `${MID} ${Q}`)).join("") + laptop(462, 48, 0.85), "diagram");

/* ---------- "Find your course": goals on the left, courses on the right ---------- */
export const goals = [["Start from zero", ["CCC", "DCA"]], ["Work in an office", ["DCA", "ADCA+", "MS Office"]], ["Work in accounts", ["Tally & GST", "GST"]], ["Design posters", ["DTP"]], ["Pass a typing test", ["Typing"]]];
export const pathOrder = ["CCC", "DCA", "ADCA+", "MS Office", "Tally & GST", "GST", "DTP", "Typing"];
export const pathArt = (length) => {
  const gy = (i) => 48 + i * 92, cy = (i) => 32 + i * 56, tones = [C.cyan, C.gold, "#a5f3fc", "#f9a8d4", C.white];
  return svg(515, 460, goals.map(([, list], i) => list.map((name) => { const y = cy(pathOrder.indexOf(name)); return p(`M176 ${gy(i)}C260 ${gy(i)} 250 ${y} 336 ${y}`, tones[i], 4); }).join("")).join("")
    + goals.map(([name], i) => r(0, gy(i) - 27, 176, 54, tones[i], 27) + t(88, gy(i) + 6, name, 16, C.ink, `${MID} ${Q}`)).join("") + pathOrder.map((name, i) => r(336, cy(i) - 22, 179, 44, C.ink2, 8) + c(336, cy(i), 6, C.white) + t(356, cy(i) + 6, name, 16, C.white, Q) + t(503, cy(i) + 5, length(name), 11.5, "#d6d3d1", END)).join(""), "path-art");
};
