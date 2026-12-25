# Ultra premium UI master plan

**Status:** all six phases are built.

**Changed while building:**
- The certificate downloads as a PNG image, not an SVG.
- The director has one section on the home page and is not in the first screen.
- The Free PDFs page lists the chapters without page numbers, because the numbers would be wrong as soon as the file is replaced.
- Ticks and crosses for answers are drawn with CSS instead of StatusMark, which keeps the pages light.
- The admin panel keeps its own "Saved" messages, so Sonner was not added.
**Goal:** every page should feel like a leading education brand, and stay fast on a low-cost Android phone.

## 1. The idea

**The network.** New Tech's logo is an N drawn as a connection between points. That line runs through the whole site, and it already appears on the study guide cover and the certificate.

**Every page opens with a real object from its subject.** No page starts with only a heading and a sentence. Courses opens with a deck of course screens, Practice with a question you can answer, Notices with a station board. Each object is useful, so it impresses and helps at the same time.

## 2. The top of every page

| # | Page | Now | New top section | Built with |
|---|---|---|---|---|
| 1 | **Home** | Light, thin line | Dark, full height. The giant N draws itself; its four points open Courses, Practice, Study guide and Enquire. Threads of light move behind it | React Bits **WebThreads**, **Magnet**; GSAP |
| 2 | **Courses** | Heading and text | A deck of the eight courses in 3D, each showing its real screen: Tally voucher, Excel sheet, poster, keyboard. Swipe or use arrow keys; choosing one goes to its details | React Bits **DepthCarousel** (GSAP) |
| 3 | **Practice** | Heading and text | A stack of real question cards on a dark desk. Answer the top one and it flies away to show the next | React Bits **Stack** (Motion) |
| 4 | **One practice topic** | Heading and two buttons | The topic's own drawing, a sliding choice of 10 or 20 questions, and one clear Start button | React Bits **RubberSegment** (Motion) |
| 5 | **Free PDFs** | Drawn cover | The guide's real pages come forward one after another, so visitors see what they will get | React Bits **CardSwap** |
| 6 | **Notices** | Heading and text | A station departure board that flips to the newest notice and its date | Own CSS tiles (React Bits SplitFlapText was too heavy for phones) |
| 7 | **Verify certificate** | New sample beside the form | The sample stays still and lifts a little under the pointer. A scan line crosses it while the number is checked, then the finished dialog opens | GSAP |
| 8 | **One notice** | Text | A large calendar date beside the title. Calm, because people came to read | shadcn |
| 9 | **Privacy, Terms** | Text | Clean reading layout with a contents list. No effects | shadcn |
| 10 | **Page not found** | Text | A lost packet leaves the line, with a way home | GSAP |
| 11 | **Admin login** | Moving threads | Stays, with the new colours | React Bits **Threads** |

## 3. The rest of each page

**Home**
- **Director:** own section with a large, still portrait. Still edited in the admin panel.
- **Numbers:** digits roll like a meter. Only facts you confirm. *Counter*
- **Courses:** a mixed-size grid whose edges glow towards the pointer. *BorderGlow*
- **How the internet works:** the full drawn scene from the study guide, with the packet travelling through it. *GSAP*
- **Footer:** a large "New Tech" whose N is the network line, with a packet running through it while scrolling.

**Courses:** pick a goal, such as "Work in accounts", and the matching courses slide to the front (*Motion*). Common questions open below (*shadcn Accordion*).

**Practice:** a drawn tick or cross for each answer (*StatusMark*), and a rolling score at the end (*Counter*).

**Free PDFs:** chapters shown as a clear list with page numbers. The step-by-step form stays, with a drawn tick when the PDF is ready.

**Notices:** calendar-style dates, a "New" mark, and items that arrive in order (*GSAP*).

**Admin panel:** quiet and quick on purpose. Rolling totals, short "Saved" messages (*shadcn Sonner*) and loading shapes (*shadcn Skeleton*).

## 4. Which tool does what

| Tool | Job |
|---|---|
| **React Bits** | The main object on each page. First choice |
| **GSAP** | Drawing lines and anything tied to scrolling |
| **Motion** (new name of Framer Motion) | Cards you swipe, sliding choices, items that change place |
| **shadcn/ui** | Forms, dialogs, menus, questions and messages |

One element is never moved by two tools. Motion loads only on pages that use it. I checked 49 React Bits components for size, extra packages, keyboard use and reduced motion. Their extra icon package is replaced with the icons we already have.

**Left out on purpose:** splash cursors, glitch text, lightning, 3D models and effects that take over scrolling. They look like a tech demo, tire the visitor or slow the phone.

## 5. Design system

| Part | Rule |
|---|---|
| **Colours** | Ink #1c1917 for dark sections, warm paper #fffdf8 for light ones, cyan #22d3ee for the network, teal #155e75 for buttons and links, gold #fbbf24 only for achievement |
| **Type** | Quicksand for headings, Mukta for reading. Home headline about 96px on a computer and 44px on a phone |
| **Rhythm** | Dark tops, light reading areas, so every page has clear chapters |
| **Depth** | One soft shadow, only for things that float |
| **Motion** | 0.2s for buttons and dialogs, 0.45s for entrances, 1.6s for the drawn line |
| **Pictures** | New Tech's own drawings and real photos. No stock students, invented reviews or unproven numbers |

## 6. Rules every effect must pass

1. **Speed:** Lighthouse performance of 90 or more on phones, main content within 2.5 seconds, no layout jumps.
2. **Text first:** the heading and main button show at once, before any effect loads.
3. **One moving background** on screen at a time. It pauses when out of view.
4. **Phones first:** weaker phones get a still picture. Nothing depends on hover.
5. **Everyone:** works by keyboard and screen reader, and stays still for visitors who turned on reduced motion.
6. **No flash:** nothing appears, vanishes and appears again.

## 7. Build order

| Phase | Work | Finished when |
|---|---|---|
| **1. Foundation** | Colours, type, shared drawings, one shared page-top layout | Every page uses them and all tests pass |
| **2. Home top and Courses top** | Sets the look for everything else | **You approve it on a phone and a computer** |
| **3. Rest of home** | Director, numbers, courses, internet scene, footer | Smooth on a phone |
| **4. Practice and Free PDFs** | Both tops, answer marks, score | Quiz and PDF form still pass every test |
| **5. Notices, Verify and small pages** | Station board, tilting sample, page not found | They match the rest |
| **6. Final checks** | All tests, Lighthouse on every page, keyboard, reduced motion | Also tried on a real Android phone and an iPhone |

## 8. What I need from you

| Item | If you do not have it |
|---|---|
| 5 to 8 real photos of the lab, classes and building | Drawings are used instead |
| Registration number and ISO certificate number | "Government registered" and "ISO certified" should come off the site |
| Confirmation of "500+ students" and "20+ years" | Those numbers come off the site |
| Your real logo file, if there is one | The drawn N stays |

## 9. Decisions

| Question | Recommended |
|---|---|
| Dark or light page tops? | **Dark.** They match the guide and certificate and make the network glow |
| Director in the hero or in their own section? | **Own section.** Bigger and more personal |
| Sound or custom cursor? | **No.** Both annoy visitors |
