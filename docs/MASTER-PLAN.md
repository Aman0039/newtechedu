# New Tech: Next.js Master Plan

Status: for approval. No application code has been changed yet.

## 1. Goals

1. Move the site from Vite to Next.js without losing any current page or URL.
2. Give the public notices, free MCQ practice and a PDF library.
3. Give the admin one secure place, `/admin`, to manage all of it.
4. Protect student information.
5. Make it look professional, feel interactive, and stay fast on a budget phone.

**Not included:** student accounts, online payments, multiple admins, SMS/OTP.

## 2. Decisions

| Topic | Decision |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript in strict mode |
| Styling | Tailwind 4 with shadcn/ui as the base components |
| Animation | GSAP with `@gsap/react`, plus selected React Bits components |
| Storage | One **private** Vercel Blob store. No database |
| Starter content | First notices, MCQs and PDFs live in the repo and are loaded once into Blob |
| Admin login | One admin. Username, password hash and session secret are environment variables |
| Certificates | Google Sheet read on the server through a read-only service account |
| Hosting | Vercel |

### Assumptions to confirm

- **A1.** Work happens in this folder (`newtechedu`), on a new `feature/nextjs-ui` branch.
- **A2.** "ProUI" means a professional look, so shadcn/ui is used rather than a paid kit.
- **A3.** The certificate page shows name, course, issue date and a partly hidden father's name. It does not show the address.
- **A4.** All certificate numbers are digits only.
- **A5.** The PDF form asks for name, phone and course interest. Email is optional.
- **A6.** Claude drafts the MCQs and PDFs in simple English, and you approve them before publishing. Hindi can follow.
- **A7.** The stone and cyan palette stays, refined. The logo is a text wordmark until you supply one.

## 3. Pages

| URL | Who | Purpose |
|---|---|---|
| `/` | Everyone | Home |
| `/courses` | Everyone | Course list (same URL as today) |
| `/courses/[slug]` | Everyone | One page for each of the 8 courses, with its own enquiry form |
| `/verify-certificate` | Everyone | Certificate check (same URL as today) |
| `/notices`, `/notices/[slug]` | Everyone | Published notices |
| `/practice`, `/practice/[topic]` | Everyone | MCQ topics and test |
| `/resources` | Everyone | PDF library; download needs contact details |
| `/privacy`, `/terms` | Everyone | Replace today's dead footer links |
| `/admin` | Admin | Login page |
| `/admin/dashboard` | Admin | Analytics overview |
| `/admin/leads` | Admin | PDF requests and admission enquiries |
| `/admin/notices` | Admin | Create, read, update, delete |
| `/admin/questions` | Admin | Create, read, update, delete |
| `/admin/resources` | Admin | Upload, replace, hide, delete PDFs |
| `/admin/profile` | Admin | Director photo, name, title, bio |

`/admin/*` is marked `noindex` and is not linked from the public site.

## 4. UI and experience

### 4.1 Direction

The subject is computer learning for beginners, so the visual idea is **a connection being made**: one thin cyan line that travels like data through a network. It appears in the hero, explains how the internet works on the home page, becomes the MCQ progress bar, and draws itself on the login page. Everything around it stays quiet.

### 4.2 Design tokens

| Token | Value | Use |
|---|---|---|
| Ink | `#1C1917` | Text, dark sections |
| Paper | `#FAFAF9` | Page background |
| Line | `#E7E5E4` | Borders |
| Signal | `#155E75` | Buttons, links |
| Signal bright | `#22D3EE` | The connection line, on dark backgrounds only |
| Notice | `#B45309` | Notice accents |
| Success / Error | `#047857` / `#B91C1C` | Always paired with an icon and words |

- **Type:** Quicksand for headings (the current brand font) and Mukta for body text, which also covers Hindi. Both are self-hosted by `next/font`.
- **Shape:** 12px radius on controls and 20px on cards. Borders first, shadows only for things that float.
- **Touch targets:** at least 44px.
- **Theme:** light for the public site; light and dark for the admin.

### 4.3 Screens

**Navbar (new).** Wordmark, Courses, Practice, Resources, Notices, Verify Certificate, and an "Enquire" button. It shrinks on scroll. On phones it is a full-height menu with large links.

**Home**

1. Notice bar with the latest pinned notice. Dismissible, and hidden when there is none.
2. Hero: heading, short promise, "Explore courses" and "Practise free". The director card sits beside it and is editable from the admin.
3. Key numbers from the current site.
4. Course highlights.
5. **How the internet works:** as the visitor scrolls, a message travels laptop → router → internet provider → server and back, with one plain sentence per step. It ends with a link to the full PDF.
6. Practice teaser: one real question, answerable on the spot.
7. Free PDFs.
8. Enquiry form with visible labels, clear errors and a real failure message.

```
┌──────────────────────────────────────────────────┐
│ NOTICE  New DCA batch starts ...        View   x │
├──────────────────────────────────────────────────┤
│ New Tech    Courses Practice Resources  [Enquire]│
│                                                  │
│ Learn computers              ┌────────────────┐  │
│ by using them.               │    (photo)     │  │
│                              │  Name          │  │
│ [Explore courses]            │  Title         │  │
│ [Practise free]              │  Short bio     │  │
│                              └────────────────┘  │
│ ──────●───────────── connection line ─────────── │
└──────────────────────────────────────────────────┘
```

**Practice test.** Choose a topic, then 10 or 20 questions. One question per screen with large answer buttons. Each answer gets immediate feedback and a short explanation. The end screen shows the score, a review of wrong answers, "Try again" and a related PDF. Keys 1-4 and Enter work. Progress survives a refresh.

**Resources.** PDF cards show the cover, page count and size. "Get PDF" opens a short form, and the download begins straight after. The visitor is not asked again on that device for 7 days.

**Verify certificate.** One large number field. Clear, separate messages for verified, not found, and service unavailable.

**Admin login (`/admin`)**

```
┌───────────────────────┬──────────────────────────┐
│  dark panel           │  Welcome back            │
│  connection line      │  Username  [__________]  │
│  draws itself and     │  Password  [_______ eye] │
│  links small nodes    │  ! Caps Lock is on       │
│                       │  [      Sign in       ]  │
│  New Tech             │  Back to website         │
└───────────────────────┴──────────────────────────┘
```

- The line reacts gently to the pointer and completes its connection on successful login.
- Loading, Caps Lock, wrong-details and too-many-attempts states are all designed.
- Works with password managers. Errors never reveal which field was wrong.
- On phones the dark panel becomes a short header, so the form is visible at once.

**Admin area.** Sidebar on desktop, bottom bar on phones.

- **Dashboard:** totals for PDF requests, enquiries, tests completed and average score, each against the previous period; a trend chart against the period before; a follow-up donut (waiting, contacted, closed); courses asked about; a map of the busiest times; test scores by range and by topic; top PDFs; newest contacts. Ranges of 7, 30 and 90 days. Choosing any part of a chart opens a dialog with the people and tests behind it. All of it comes from recorded activity and contacts, in India time.
- **Lists:** search, filters, paging, helpful empty states.
- **Editors:** live preview, draft and publish, unsaved-changes warning, confirmation before deleting.
- **Profile:** upload, crop and preview the photo on the real card before saving.

### 4.4 Where React Bits and GSAP are used

| Place | React Bits | GSAP |
|---|---|---|
| Home hero | Split Text on the sub-line, Magnet on the main button | Entrance timeline, connection line |
| Key numbers | Count Up | |
| Course cards | Spotlight Card | Staggered reveal with ScrollTrigger |
| How the internet works | | Pinned ScrollTrigger scene with MotionPath |
| Practice | Stepper for setup | Question transitions, score reveal |
| Resources | Folder | Cards rearrange with Flip when filtered |
| Notices | Animated List | |
| Admin login | Threads background | Entrance, error shake, success transition |
| Admin dashboard | Count Up | Short transitions only |

**Rules that keep it fast and usable**

- The main heading is visible in the first HTML and never waits for an animation.
- At most one WebGL background per page, loaded after the content. It becomes a still image on weak devices.
- Reduced-motion settings remove scroll scenes, movement and WebGL. The content stays complete.
- Scroll is never hijacked. The pinned scene becomes simple stacked steps on phones.
- Each React Bits component is copied into the repo, its dependencies checked, and restyled to our tokens.
- `framer-motion` is removed. `motion` stays only if a chosen React Bits component needs it.

## 5. Architecture

```
Browser ── pages ───────────► Next.js on Vercel ──► Private Blob store
        ── certificate no. ─►        │              content, leads, files
        ── forms ───────────►        └────────────► Google Sheet (read-only)
```

### 5.1 Folders

```
src/
  app/(public)/...          public pages
  app/admin/page.tsx        login
  app/admin/(panel)/...     dashboard and management pages
  app/api/...               certificate, downloads, uploads, test results
  components/ui             shadcn/ui
  components/bits           React Bits
  components/motion         GSAP wrappers
  features/                 notices, questions, resources, leads, profile, certificates
  lib/                      auth, storage, env, validation (server-only)
content/seed/               starter notices, questions, profile
content/pdfs/               source for the starter PDFs
```

### 5.2 Storage layout

| Path in the private store | Contents |
|---|---|
| `content/notices.json` | Notices: title, body, dates, pinned, status |
| `content/questions/{topic}.json` | Questions: text, 4 options, answer, explanation, level, status |
| `content/resources.json` | PDF details |
| `content/profile.json` | Director photo reference, name, title, bio |
| `files/pdfs/...`, `files/images/...` | Uploaded files, new name on every upload |
| `leads/{month}/{id}.json` | One file per contact |
| `events/{month}/{type}_{topic}_{score}_{id}` | Anonymous activity; the file name holds the data |

- **No lost edits:** saves use Blob's ETag check. If two tabs edit the same content, the second is told to reload instead of overwriting.
- **No lost contacts:** each contact is its own file, so simultaneous submissions cannot collide.
- **Fast pages:** public content is cached by Next.js and refreshed when the admin saves. Edits always read the latest copy, bypassing Blob's cache.
- **Backup:** a "Download backup" button in the admin exports all content and contacts.
- **Swappable:** all access goes through one storage module, so a database could replace it later.

### 5.3 Limits to know about

Vercel's free Hobby plan includes 2,000 Blob writes and listings a month. **Going over locks Blob for 30 days**, which would stop the admin area and downloads. Hobby is also for non-commercial use only. **Vercel Pro is therefore recommended before launch.**

Either way, only completed tests, PDF requests and enquiries are recorded, never every click. Page-visit numbers come from Vercel Web Analytics and are viewed in Vercel.

## 6. Security and privacy

**Admin**

- The password is stored only as a salted scrypt hash. A small script generates it on your computer.
- The session is a signed cookie: `HttpOnly`, `Secure`, `SameSite=Strict`, 8 hours.
- Every admin page, action and API route checks the session itself, not only the layout or `proxy.ts`.
- Changing the password means updating the variable in Vercel and redeploying. Changing `SESSION_SECRET` signs out every device.

**Rate limiting.** Vercel Firewall limits login, certificate and form requests per visitor. Hobby allows one shared rule; Pro allows separate limits for each.

**Input.** Zod validation on the server for every form. Notices accept limited formatting, never raw HTML. CSV export neutralises spreadsheet formulas.

**Uploads.** PDFs and images only, with type and size checks. Photos are re-encoded, which removes hidden location data. PDFs upload directly to Blob after an admin check, because Vercel Functions cannot accept large request bodies.

**PDF downloads.** The link is signed and expires after 10 minutes. Phone numbers are checked for format, not ownership, so some contacts may be fake.

**Certificates.** Digits only, exact match, and only the fields in A3 leave the server.

**Contacts.** The form explains why details are collected and links to the privacy page. The admin can delete any contact. Contacts older than 12 months are flagged for deletion. The form asks under-18s to have a parent fill it in. India's data protection rules on children's data are due around May 2027, so have this wording checked by a professional.

### Environment variables

| Variable | Purpose |
|---|---|
| `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` | Login |
| `SESSION_SECRET` | Signs sessions and download links |
| `GOOGLE_SHEET_ID`, `GOOGLE_SHEET_NAME` | Certificate sheet |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY_BASE64` | Read-only sheet access |
| `BLOB_READ_WRITE_TOKEN` | Local development; Vercel authenticates automatically |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `..._TEMPLATE_ID`, `..._PUBLIC_KEY` | Enquiry emails; public by design |

A committed `.env.example` lists names only. The hash format avoids `$`, which Next.js would otherwise try to expand.

## 7. Starter content

**MCQs, 100 questions:** Computer Basics, MS Office, Internet and Networking, Full Forms, Tally and GST. 20 each, with explanations.

**Study guide, one PDF** (changed from five separate PDFs at your request)

1. Cover, director page and all eight courses
2. How the Internet Works
3. Networking Basics
4. Important Full Forms
5. Important Questions, with answers
6. Find your course, and how to join

Every page carries the New Tech sign. The artwork is drawn for New Tech, with no stock photos. It is generated from the repo, so corrections are easy.

**Needed from you:** logo, classroom photos, fees or batch timings if they should appear, and the correct spelling of the address.

## 8. Build phases

Each phase ends with a working preview link for your approval.

| # | Phase | Finished when |
|---|---|---|
| 1 | **Next.js move.** Port all pages, remove the Vite files and the old `vercel.json` rewrite, set up type checking, linting and tests | All three current URLs work and look the same or better |
| 2 | **Fixes.** Secure certificate check, enquiry form, SEO, sitemap, social image, privacy and terms | Letters and wrong numbers never verify; failed sends show an error |
| 3 | **Design system.** Tokens, navbar, footer, home page, GSAP and React Bits | Approved on phone and desktop |
| 4 | **Storage and login.** Blob, `/admin`, admin layout | Signed-out visitors cannot reach any admin page, action or API |
| 5 | **Notices and profile** | An edit in the admin appears on the live site without a redeploy |
| 6 | **MCQ practice** and question management | A full test works by touch and by keyboard |
| 7 | **PDFs and contacts** | A PDF cannot be opened without a valid link; every contact reaches the admin |
| 8 | **Analytics** | Dashboard totals match a known set of test data |
| 9 | **Launch** | Every item in section 9 passes |

## 9. Quality and launch

**Targets:** Lighthouse mobile of 90+ for performance and 95+ for accessibility and SEO on public pages. WCAG 2.2 AA contrast and full keyboard use.

**Checks:** type check, lint, unit tests and browser tests run in parallel on every push. Browser tests cover login, access control, all create/edit/delete flows, the PDF form, the MCQ test and certificates. Tests use fake data, never real student records.

**Launch order**

1. Create the service account and share the sheet with it as Viewer.
2. Add the environment variables in Vercel and set the framework to Next.js.
3. Test the preview, including a real certificate that you check yourself.
4. Go live and test again.
5. **Only then** set the sheet's general access to Restricted.
6. Confirm that certificates still verify and that the old public link no longer opens.

**Rollback:** Vercel can restore the previous version in one click. If a rollback is needed, do it before step 5.

## Changes made while building

- The five PDFs became one study guide.
- A home button that jumps to the top of the page was added to public pages.
- React Bits Folder, Stepper, Animated List and Count Up, and the GSAP Flip effect, were not used. They needed extra packages or added little; GSAP does the counting.
- The dashboard chart is drawn directly, without a chart library.

## Speed and search

- **Script only where it is needed.** Fades, the hero line and the notice board use the browser's own animation. GSAP loads for the internet journey when the visitor scrolls near it, and on the admin login.
- **Course drawings** below the first screen come from `/art/<course>.svg` when the visitor comes near.
- **Search facts** are in `src/lib/seo.tsx`: the organisation, page trail, courses and notices. They must only repeat what the page itself says.
- **Sharing pictures** come from `src/lib/share-image.tsx`, one for each main page, course and practice topic.
- **A new course** needs an entry in `src/features/courses.ts`, a sentence for each new topic in `src/features/course-topics.ts`, and a drawing. Its page, sitemap line and sharing picture then follow by themselves.
