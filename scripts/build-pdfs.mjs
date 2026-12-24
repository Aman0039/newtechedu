// Builds the New Tech study guide: cover, brochure, four chapters, and the closing New Tech pages.
// Writes content/pdfs/new-tech-study-guide.pdf and content/seed/resources.json.
// Needs Google Chrome and an internet connection (for the fonts). Run: npm run pdfs
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import QRCode from "qrcode";
import { byteArt, courseArt, coverArt, internetArt, mark, networkArt, omrArt, packetsArt, partsArt, pathArt, topologyArt } from "../src/features/drawings.mjs";

const questions = JSON.parse(readFileSync("content/seed/questions.json", "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const table = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
const terms = (rows) => `<dl>${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const steps = (rows) => `<ol class="steps">${rows.map(([a, b]) => `<li><b>${esc(a)}</b><p>${esc(b)}</p></li>`).join("")}</ol>`;
const tip = (text) => `<p class="tip"><b>Remember:</b> ${esc(text)}</p>`;

const SITE = "https://newtechedu.vercel.app";
const PHONES = ["+91 99731 46615", "+91 85444 68241"];
const tel = (phone) => `tel:${phone.replaceAll(" ", "")}`;
const profile = JSON.parse(readFileSync("content/seed/profile.json", "utf8"));
const photo = `data:image/webp;base64,${readFileSync(`public${profile.photo}`).toString("base64")}`;
const qr = (url) => QRCode.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#1c1917", light: "#ffffff" } });
const topicSlugs = ["computer-basics", "ms-office", "internet-networking", "full-forms", "tally-gst"];
const qrs = Object.fromEntries(await Promise.all([...topicSlugs.map((slug) => [slug, `${SITE}/practice/${slug}`]), ["practice", `${SITE}/practice`], ["enquire", `${SITE}/#enquire`], ["verify", `${SITE}/verify-certificate`]].map(async ([key, url]) => [key, await qr(url)])));

// name, length, what you learn, what it leads to
const courses = [
  ["ADCA+", "12 months", "Windows, Word, Excel, internet, DTP basics and Tally with GST", "Office administration, accounts and computer operator work"],
  ["DCA", "6 months", "Windows, Word, Excel, PowerPoint and internet", "Entry-level office jobs and data entry"],
  ["Tally & GST", "6 months", "Tally Prime, ledgers, vouchers, inventory and GST returns", "Accounting, GST assistance and bookkeeping"],
  ["DTP", "3 months", "PageMaker, Photoshop, CorelDRAW, posters and print", "Graphic design, printing and freelance work"],
  ["GST", "3 months", "Registration, rates and HSN, invoicing and returns", "Tax and compliance work in firms"],
  ["CCC", "3 months", "Computer basics, email, digital payments and cyber safety", "Jobs that need basic computer knowledge"],
  ["MS Office", "3 months", "Word, Excel, PowerPoint, mail merge and charts", "Office administration and documentation"],
  ["Typing", "3 months", "English and Hindi typing, speed and accuracy", "Clerical work, data entry and government exams"],
];
const lengthOf = (name) => courses.find(([course]) => course === name)[1];

const chapters = [
  { id: "internet", title: "How the Internet Works", tone: "ink", art: internetArt, next: ["CCC", "Internet, email, digital payments and safety, step by step."], summary: "Follow one message from your phone to a server and back.", body: `
    <p class="lead">You type a website name and a page appears in about a second. This guide shows what happens in that second.</p>
    <h2>What is the internet?</h2><p>The internet is a worldwide network of connected networks. Your home, your school and big companies all have small networks. The internet joins them, so any device can send data to any other.</p>
    <h2>The journey of one web page</h2>${steps([["You type a name", "You enter example.com in a browser such as Chrome."], ["DNS finds the number", "Computers use numbers called IP addresses. DNS is like a phone book: it changes the name into the number."], ["Your router sends the request out", "The router is the door between your home network and the internet."], ["Your internet provider carries it", "Companies such as Jio, Airtel and BSNL pass the request along cables and towers. It may cross many routers on the way."], ["The server receives it", "A server is a computer that is always on, waiting to answer requests. It finds the page you asked for."], ["The page comes back in packets", "The page is cut into small pieces called packets. They may take different roads and are joined in the right order on your device."], ["Your browser shows the page", "The browser reads the code and draws text, pictures and buttons."]])}
    ${tip("Name → DNS → router → provider → server → packets → browser.")}
    ${packetsArt()}<p class="caption">One page travels as numbered packets. They can take different roads and are put back in order at the end.</p>
    <h2>Internet and web are not the same</h2>${table(["Internet", "Web (WWW)"], [["The roads", "One kind of traffic on the roads"], ["Cables, routers and rules", "Pages and links opened in a browser"], ["Also carries email, calls and games", "Uses HTTP and HTTPS"]])}
    <h2>Words to know</h2>${terms([["Browser", "The program that opens websites: Chrome, Edge, Firefox."], ["URL", "The full address of a page, such as https://example.com/courses."], ["Upload", "Sending data from your device."], ["Download", "Bringing data to your device."], ["Bandwidth", "How much data can travel in one second, for example 50 Mbps."]])}
    <h2>Stay safe online</h2><ul><li>Look for <b>https</b> before typing a password. It protects data on the way, but it does not prove the website is honest.</li><li>Never share an OTP, PIN or password with anyone, even if they say they are from your bank.</li><li>Use a different, long password for every important account.</li><li>Do not open links in messages that promise prizes or create panic.</li></ul>
    <h2>Check yourself</h2><ol><li>What does DNS do?</li><li>What is the job of a router?</li><li>Why is data cut into packets?</li></ol><p class="answers"><b>Answers:</b> 1. It changes a website name into an IP address. 2. It passes data between your network and the internet. 3. Small pieces are easy to send, and only a lost piece has to be sent again.</p>` },
  { id: "networking", title: "Networking Basics", tone: "teal", art: networkArt, next: ["DCA", "Learn to use a computer and the internet with confidence."], summary: "LAN, WAN, routers, switches and IP addresses.", body: `
    <p class="lead">A network is two or more devices joined together so that they can share data, a printer or an internet connection.</p>
    <h2>Types of network</h2>${table(["Type", "Area", "Example"], [["PAN", "A few metres", "Phone and earbuds on Bluetooth"], ["LAN", "One building", "Computers in our lab"], ["MAN", "One city", "Cable TV or city broadband network"], ["WAN", "Countries and the world", "The internet"]])}
    <h2>Network devices</h2>${terms([["Router", "Joins two networks, such as your home and the internet."], ["Switch", "Joins many devices in one LAN and sends data only to the right one."], ["Hub", "An older device that sends data to every connected device."], ["Modem", "Changes signals so that data can travel on the provider's line."], ["Access point", "Lets devices join the network by Wi-Fi."], ["Network card (NIC)", "The part inside a device that connects it to a network."]])}
    ${tip("A switch works inside one network. A router works between networks.")}
    <h2>Addresses on a network</h2>${table(["Address", "What it is", "Example"], [["IP address", "Given by the network, and can change", "192.168.1.10"], ["MAC address", "Set for the network card by its maker", "00:1A:2B:3C:4D:5E"], ["Domain name", "An easy name for people", "example.com"]])}
    <h2>How devices are arranged (topology)</h2>${topologyArt()}${table(["Shape", "How it works", "If a cable fails"], [["Star", "All devices join one central switch", "Only that device stops"], ["Bus", "All devices share one main cable", "The network can stop"], ["Ring", "Each device joins the next in a circle", "The ring can break"], ["Mesh", "Devices have many links between them", "Data takes another path"]])}
    <h2>Cable or Wi-Fi?</h2>${table(["", "Good points", "Weak points"], [["Cable", "Steady, fast, harder to spy on", "Needs wires and ports"], ["Wi-Fi", "Easy, no wires", "Walls and distance weaken it"], ["Fibre", "Very fast over long distances", "Costs more and needs careful fitting"]])}
    <h2>When the internet stops working</h2>${steps([["Check the simple things", "Is Wi-Fi on? Is the cable pushed in fully?"], ["Try another website", "If one opens and another does not, the problem is with that website."], ["Restart the router", "Switch it off, wait 30 seconds, and switch it on."], ["Try another device", "If all devices fail, call your internet provider."]])}` },
  { id: "full-forms", title: "Important Full Forms", tone: "pale", art: partsArt, next: ["ADCA+", "Go from full forms to real office and accounting work."], summary: "The short forms that appear most often in computer exams.", body: `
    <p class="lead">Learn one group a day. Cover the right column, say the full form aloud, then check.</p>
    <div class="pair"><div><h2>Computer parts and memory</h2>${table(["Short form", "Full form"], [["CPU", "Central Processing Unit"], ["ALU", "Arithmetic Logic Unit"], ["CU", "Control Unit"], ["RAM", "Random Access Memory"], ["ROM", "Read Only Memory"], ["HDD", "Hard Disk Drive"], ["SSD", "Solid State Drive"], ["USB", "Universal Serial Bus"], ["GPU", "Graphics Processing Unit"], ["SMPS", "Switched Mode Power Supply"], ["UPS", "Uninterruptible Power Supply"], ["BIOS", "Basic Input Output System"], ["CD", "Compact Disc"], ["DVD", "Digital Versatile Disc"], ["LCD", "Liquid Crystal Display"], ["LED", "Light Emitting Diode"], ["HDMI", "High-Definition Multimedia Interface"], ["VGA", "Video Graphics Array"]])}</div><div><h2>Internet and networking</h2>${table(["Short form", "Full form"], [["WWW", "World Wide Web"], ["URL", "Uniform Resource Locator"], ["HTTP", "HyperText Transfer Protocol"], ["HTTPS", "HyperText Transfer Protocol Secure"], ["HTML", "HyperText Markup Language"], ["IP", "Internet Protocol"], ["TCP", "Transmission Control Protocol"], ["DNS", "Domain Name System"], ["ISP", "Internet Service Provider"], ["LAN", "Local Area Network"], ["MAN", "Metropolitan Area Network"], ["WAN", "Wide Area Network"], ["PAN", "Personal Area Network"], ["FTP", "File Transfer Protocol"], ["SMTP", "Simple Mail Transfer Protocol"], ["VPN", "Virtual Private Network"], ["MODEM", "Modulator-Demodulator"], ["NIC", "Network Interface Card"]])}</div></div>
    ${byteArt()}<div class="pair new-page"><div><h2>Software and files</h2>${table(["Short form", "Full form"], [["OS", "Operating System"], ["GUI", "Graphical User Interface"], ["PDF", "Portable Document Format"], ["JPEG", "Joint Photographic Experts Group"], ["PNG", "Portable Network Graphics"], ["GIF", "Graphics Interchange Format"], ["ASCII", "American Standard Code for Information Interchange"], ["SQL", "Structured Query Language"], ["DBMS", "Database Management System"], ["DTP", "Desktop Publishing"], ["OCR", "Optical Character Recognition"]])}<h2>Storage units</h2>${table(["Unit", "Equal to"], [["1 nibble", "4 bits"], ["1 byte", "8 bits"], ["1 KB (kilobyte)", "1024 bytes"], ["1 MB (megabyte)", "1024 KB"], ["1 GB (gigabyte)", "1024 MB"], ["1 TB (terabyte)", "1024 GB"]])}</div><div><h2>Courses, accounts and payments</h2>${table(["Short form", "Full form"], [["ADCA", "Advanced Diploma in Computer Applications"], ["DCA", "Diploma in Computer Applications"], ["CCC", "Course on Computer Concepts"], ["GST", "Goods and Services Tax"], ["CGST", "Central Goods and Services Tax"], ["SGST", "State Goods and Services Tax"], ["IGST", "Integrated Goods and Services Tax"], ["GSTIN", "Goods and Services Tax Identification Number"], ["HSN", "Harmonised System of Nomenclature"], ["PAN", "Permanent Account Number"], ["ATM", "Automated Teller Machine"], ["OTP", "One Time Password"], ["UPI", "Unified Payments Interface"], ["NEFT", "National Electronic Funds Transfer"], ["RTGS", "Real Time Gross Settlement"], ["IMPS", "Immediate Payment Service"]])}</div></div>` },
  { id: "questions", title: "Important Questions", tone: "gold", art: omrArt, summary: "100 multiple-choice questions with answers.", body: `
    <p class="lead">Try each topic without looking at the answers. You can also practise these questions on our website and read a short explanation for each.</p>
    ${[["computer-basics", "Computer Basics"], ["ms-office", "MS Office"], ["internet-networking", "Internet and Networking"], ["full-forms", "Full Forms"], ["tally-gst", "Tally and GST"]].map(([slug, name]) => { const list = questions.filter((q) => q.topic === slug); return `<div class="topic" id="q-${slug}"><h2>${name}</h2><a href="#a-${slug}">Go to answers</a><a class="scan" href="${SITE}/practice/${slug}">Take this test on your phone${qrs[slug]}</a></div><ol class="mcq">${list.map((q) => `<li><b>${esc(q.text)}</b><span>${q.options.map((o, i) => `<i>${"ABCD"[i]}. ${esc(o)}</i>`).join("")}</span></li>`).join("")}</ol><p class="answers" id="a-${slug}"><b>Answers:</b> ${list.map((q, i) => `<span class="key">${i + 1}<b>${"ABCD"[q.answer]}</b></span>`).join("")} <a href="#q-${slug}">Back to questions</a></p>`; }).join("")}` },
];

const brand = (tile) => `<div class="brand">${mark(40, tile)}<span>New Tech<small>Computer Education Center</small></span></div>`;
const sign = (tile) => `<div class="sign">${mark(17, tile)}<b>New Tech</b><span>newtechedu.vercel.app</span></div>`;

const cover = (pages) => `<section class="full ink cover">${brand("#292524")}<div class="map">${coverArt()}${chapters.map((c, i) => `<a class="stop s${i + 1}" href="#${c.id}"><b>${c.title}</b><span>Page ${pages[c.id]}</span></a>`).join("")}</div>
  <div class="title"><h1>Computer Study Guide</h1><p>For beginners, in simple English. Tap a number to open its chapter.</p></div>
  <nav><a href="#brochure">New Tech courses <span>${pages.brochure}</span></a><a href="#join">Find your course <span>${pages.join}</span></a></nav></section>`;

const card = ([name, length, learn, leads]) => `<a class="course" href="${SITE}/courses">${courseArt(name)}<div><h2>${esc(name)}<span>${length}</span></h2><p>${esc(learn)}</p><p class="leads"><b>Leads to</b> ${esc(leads)}</p></div></a>`;
const brochure = `<section class="full ink teacher" id="brochure"><img src="${photo}" alt="${esc(profile.name)}"><div><h1>${esc(profile.name)}</h1><p class="who">${esc(profile.title)}</p><p class="bio">${esc(profile.bio)}</p>
  <ul><li><b>Practical classes</b>You learn each topic by doing it on a computer.</li><li><b>Batches that fit your day</b>Morning, afternoon and weekend.</li><li><b>Certificates you can check</b>Anyone can verify one on our website.</li></ul></div>${sign("#292524")}</section>
  <section class="courses"><h1>What you will have on your screen</h1><p class="lead">Eight courses. Every picture shows the kind of work you will practise.</p><div>${courses.slice(0, 4).map(card).join("")}</div></section>
  <section class="courses second"><div>${courses.slice(4).map(card).join("")}</div></section>`;

const opener = (c, i) => `<section class="full opener ${c.tone}" id="${c.id}"><header><span>${i + 1}</span><h1>${c.title}</h1><p>${c.summary}</p></header>${c.art()}${sign(c.tone === "ink" ? "#292524" : undefined)}</section>`;
const nextStep = ([name, why]) => `<aside class="next"><div class="thumb">${courseArt(name)}</div><div><h2>Learn this at New Tech: ${name}</h2><p>${why} ${lengthOf(name)}.</p><p>${PHONES.map((phone) => `<a href="${tel(phone)}">${phone}</a>`).join("")}</p></div></aside>`;
const chapter = (c, i) => `${opener(c, i)}<section class="part">${c.body}${c.next ? nextStep(c.next) : ""}</section>`;

const closing = `<section class="full ink finder" id="join"><h1>What do you want to do?</h1><p>Follow the line from your goal to the course that fits it.</p>${pathArt(lengthOf)}<ol><li><b>Call or visit</b>Tell us your goal and your free hours.</li><li><b>Choose a batch</b>Morning, afternoon or weekend.</li><li><b>Start learning</b>Ask us for the fees and the next start date.</li></ol>${sign("#292524")}</section>
  <section class="full join">${brand()}<h1>Come and sit at a computer with us</h1><p class="lead">Ask about fees, batch times and the next start date. We will help you choose.</p>
  <div class="call">${PHONES.map((phone) => `<a href="${tel(phone)}">${phone}</a>`).join("")}</div>
  <div class="codes">${[["enquire", "Ask about admission", "/#enquire"], ["practice", "Practise free tests", "/practice"], ["verify", "Verify a certificate", "/verify-certificate"]].map(([key, name, path]) => `<a href="${SITE}${path}">${qrs[key]}<b>${name}</b><span>Scan or tap</span></a>`).join("")}</div>
  <address><b>New Tech Computer Education Center</b><br>New Anumandal, Sansa Road, Punchdev Mandir<br>Daudnagar, Aurangabad (Bihar) 824143<br><a href="mailto:newtechedu01@gmail.com">newtechedu01@gmail.com</a><br><a href="https://www.instagram.com/new_tech_computer_education">Instagram: new_tech_computer_education</a></address></section>`;

const parts = [["brochure", brochure], ...chapters.map((c, i) => [c.id, chapter(c, i)]), ["join", closing]];

const css = readFileSync("scripts/pdf/guide.css", "utf8").replace("SIGN", () => `url("data:image/svg+xml;base64,${Buffer.from(mark(17)).toString("base64")}")`);
const html = (content) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>New Tech Computer Study Guide</title><link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;600&family=Quicksand:wght@600;700&display=block" rel="stylesheet"><style>${css}</style></head><body>${content}</body></html>`;

const browser = await chromium.launch({ channel: "chrome" });
async function print(content) {
  const page = await browser.newPage();
  await page.setContent(html(content), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await page.close();
  return { pdf, pages: pdf.toString("latin1").match(/\/Type\s*\/Page(?![a-zA-Z])/g).length };
}
// Print each part alone first, to learn its length and so the page numbers on the cover.
const lengths = await Promise.all(parts.map(([, content]) => print(content)));
const starts = {};
let next = 2;
parts.forEach(([id], i) => { starts[id] = next; next += lengths[i].pages; });
const book = await print(cover(starts) + parts.map(([, content]) => content).join(""));
await browser.close();
console.log(starts, book.pages, "pages", Math.round(book.pdf.length / 1024), "KB");
if (book.pages !== next - 1) throw new Error(`Page numbers would be wrong: expected ${next - 1} pages, got ${book.pages}`);
writeFileSync("content/pdfs/new-tech-study-guide.pdf", book.pdf);
writeFileSync("content/seed/resources.json", JSON.stringify([{ id: "new-tech-study-guide", title: "New Tech Computer Study Guide", description: "One free guide for beginners: how the internet works, networking basics, important full forms and 100 questions with answers.", contents: [...chapters.map((c) => c.title), "New Tech courses"], file: "seed/new-tech-study-guide.pdf", pages: book.pages, bytes: book.pdf.length, status: "published", updatedAt: new Date().toISOString() }], null, 2) + "\n");
