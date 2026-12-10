# SPEC: Simran's personal website

## 1. Overview
A small personal website for Simran, written for peers and the community, whose goal is that visitors get to know Simran. Five pages in English and German. Plain HTML, CSS and JavaScript, no build step, no frameworks. The only external request is the guestbook talking to Supabase.

## 2. Audience and tone
- Peers: fellow students and people in data and business informatics.
- First person, casual ("Hi, I'm Simran..."). Short sentences, friendly, no buzzwords.

## 3. Content

### Pages and navigation
| File | Page | Purpose |
|---|---|---|
| `index.html` | Home | Greeting, one-line description, three cards linking to the other pages |
| `about.html` | About me | Short personal intro |
| `cv.html` | CV | Experience and education timelines, skills |
| `hobbies.html` | Hobbies | Four interests as cards |
| `guestbook.html` | Guestbook | Visitors leave a name and a message; entries are stored in Supabase (table `guestbook`, Row Level Security: public read, insert with length limits) and listed newest first |

Shared header on every page: site name "Simran" (links to `index.html`), links Home / About / CV / Hobbies / Guestbook, language switch (EN | DE), theme toggle. Current page marked with `aria-current="page"`. Shared footer: "Made by Simran" and the year only. No contact details.

### Home
- Heading: "Hi, I'm Simran"
- Tagline: "Business informatics student and data analytics working student from Stuttgart."
- Three cards: About me, CV, Hobbies, each with a one-line teaser.

### About me
Draft (Simran to review; use only these facts, invent nothing else):

"I'm from Stuttgart. I'm in my 7th semester of Business Informatics at Stuttgart Media University (HdM), and I work as a working student in data analytics at Philips. I like turning messy data into something people can actually use. When I'm not studying or working, you'll find me reading, drawing or out with friends."

### CV
Order: Experience, Education, Skills. Newest first.

Experience (vertical timeline):
1. Philips: Working student, Data Analytics. Present.
2. Siemens: Internship, Data Analytics. (no dates)
3. Mercedes: Data, 7 months. (no dates, role title not given)

Education:
- Stuttgart Media University (HdM): Business Informatics, 2023-2027 (currently 7th semester).

Skills (chips): SQL, Python, Power BI / Tableau, Excel.

Open items for Simran (left out on purpose, not guessed): Philips start date, Siemens and Mercedes dates, Mercedes role title, degree type (e.g. B.Sc.).

### Hobbies
Four cards, each with an emoji icon (no image files) and a title only:
- Reading
- Drawing
- Going out with friends
- Watching movies and series

### German
Every visible string exists in English and German. Claude drafts the German; Simran proofreads before publishing. Company, university and tool names stay unchanged.

### Must not be on the site
- No email, phone, address, contact form or "contact" section
- No photo or other pictures of Simran
- No social media links or embeds
- No analytics, trackers, cookies, cookie banner or third-party scripts, fonts, CDNs or iframes. Exception: the guestbook calls the Supabase REST API with `fetch` (no Supabase library). Only the public anon key may be in the code, never the service_role key.

## 4. Design
- Mood: warm and friendly. Cream backgrounds, rounded corners (12-16px), soft shadows, generous spacing.
- Light palette: background `#FFF8F3`, surface `#FFFFFF`, text `#3B2F2F`, muted text `#6E5D5D`, accent (dusty rose) `#C97B84` for fills and borders, `#A8505C` for text and links.
- Dark palette: background `#231B1C`, surface `#2E2425`, text `#F3E9E6`, muted `#BBA9A6`, accent `#E0A0A8`.
- Both palettes must keep body text at 4.5:1 contrast or better; verify during the build.
- Typography (system fonts only): headings `Georgia, "Iowan Old Style", serif`; body `system-ui, -apple-system, "Segoe UI", sans-serif`. Base 18px, line height 1.6, content width max about 42rem.
- Components: sticky header, hero block on Home, cards (Home, Hobbies), vertical timeline with a rose line and dots (CV), skill chips, footer.
- Motion: subtle hover lift on cards and a short fade-in; all disabled under `prefers-reduced-motion`.
- Responsive: mobile first, works from 360px up; nav wraps instead of a hamburger menu.
- Accessibility: semantic landmarks, skip link, visible focus ring, alt text where images exist (none planned), `lang` attribute kept in sync with the language switch.

## 5. Technical approach
Plain HTML, CSS and JavaScript in the repo root folder. `index.html` is the start page.

```
index.html
about.html
cv.html
hobbies.html
css/style.css      shared styles, light and dark tokens as CSS custom properties
js/i18n.js         translations: { en: {...}, de: {...} } keyed by string id
js/main.js         theme toggle, language switch, current-page nav state, like counter
js/guestbook.js    guestbook: load and add entries via Supabase REST
SPEC.md
```

- All links and assets use relative paths (per `CLAUDE.md`), e.g. `href="css/style.css"`, `href="about.html"`. No leading `/`. This also keeps the site working if GitHub Pages serves it from a sub-path (the repo is named `Simran.github.io` under the account `Simran-Pooni`, so the live URL may not be at the domain root).
- Language: elements carry `data-i18n="key"`. HTML ships with English text as the no-JavaScript fallback. `main.js` replaces text from `i18n.js`, sets `<html lang>`, and updates the page `<title>`. Default: German if `navigator.language` starts with `de`, otherwise English. Choice saved in `localStorage`.
- Theme: `data-theme="light|dark"` on `<html>`. Default light. Toggle saved in `localStorage`. A tiny inline script in each `<head>` applies the saved theme before first paint to avoid a flash.
- `localStorage` access wrapped in try/catch; the site works without it. It stores theme, language, the like count and the time of the last guestbook entry, only in the visitor's browser. Guestbook entries (name and message) are sent to Supabase, which also sees visitors' IP addresses.
- No build tools, no npm, no frameworks. The only external URL in the code is the Supabase project URL in `js/guestbook.js`.
- Hosting: GitHub Pages from `main`, root folder.

## 6. Acceptance checklist (for the later build)
- [ ] All four pages open from `index.html` and link to each other with relative paths
- [ ] EN/DE switch changes every visible string and `<html lang>`; choice persists after reload
- [ ] Theme toggle works, defaults to light, persists, no flash on load
- [ ] Layout is fine at 360px, 768px and 1280px
- [ ] Text contrast is at least 4.5:1 in both themes
- [ ] Keyboard-only navigation works with a visible focus ring
- [ ] Search of the code finds no `http://` or `https://` resource references except the Supabase URL, no analytics, no email address, no photo
- [ ] Guestbook: entries load, a new entry appears, HTML in a message is shown as text
- [ ] German texts reviewed by Simran
- [ ] Open items in section 3 (Philips start date, other dates, role titles, degree type) answered or consciously left out

## 7. Out of scope
Blog, contact form, CMS, photo gallery, analytics, build pipeline, moderation tools for the guestbook.
