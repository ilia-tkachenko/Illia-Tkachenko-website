# FeelmiX — Complete Project Handoff

Prepared from direct inspection of the live project source. Updated
2026-12-10 to reflect the confirmed creative direction. Structure note:
every section below is labeled either **CURRENT LIVE STATE** (what exists
in the shipped code today, verified by direct inspection) or **TARGET
CREATIVE DIRECTION** (what the project is now confirmed to become). Do
not read a TARGET section as already implemented.

## 0. CRITICAL: Where this project actually lives (CURRENT LIVE STATE)

**There is no connected GitHub repository.** The entire project exists as a
**Claude Artifact** (a hosted static page on claude.ai), not as files in a
git repo on disk. Concretely:

- Artifact slug: `28152f8a-0f17-4612-abfc-298581827827`
- Public URL: `https://claude.ai/artifact/5x5RLj82NUEM1TdEfvxm1G`
- Title: "FeelmiX · neural interface"
- It is a **multi-file artifact** with exactly these served files:
  - `index.html` (41.4 KB)
  - `site.css` (19.5 KB)
  - `tw.css` (10.2 KB)
  - `feelmix-logo-black.png`, `feelmix-logo-white.png`
  - `hero.mp4` (3.83 MB), `hero-poster-sm.jpg` (23 KB)
  - `cards/hear.jpg`, `cards/play.jpg`, `cards/feel.jpg`
- All edits so far were made by an AI assistant directly through Anthropic's
  Artifacts API (publish/edit tools), never through git, npm, or a local
  dev server the user ran themselves.
- **Action required before Claude Code / GitHub work can begin:** export
  these exact files from the live artifact and push them as the initial
  commit of a new repo. Until that happens, "inspect the connected GitHub
  repository" (as asked in the Claude Code start prompt) will find
  nothing, or an out-of-date copy.

## 1. Project structure & file inventory (CURRENT LIVE STATE, verified)

Single-page static site. No build step, no bundler, no package.json, no
node_modules, no framework runtime. Just three text files plus media:

| File | Role |
|---|---|
| `index.html` | All markup, all page-specific `<style>` (hero ticker, word-reveal keyframes, scroll-fx helper classes), and all three `<script>` blocks (scroll-fx engine, nav/scroll/hero-scrub logic, ticker text injection). |
| `site.css` | The actual design system: nav, glass-pill buttons, hero layout/typography, statement section, marquee, direction (dark) section, product cards, info grid, footer. This is where almost all visual tuning happens. |
| `tw.css` | **Not real Tailwind.** It's a hand-written CSS file that manually implements the small subset of Tailwind utility class names used in `index.html` (`.flex`, `.grid-cols-1`, `.md:grid-cols-3`, `.absolute`, etc.), so the page needs no Tailwind build or CDN script. Its own header comment says exactly this. |
| `feelmix-logo-black.png` / `-white.png` | Logo, swapped via opacity based on light/dark nav skin. |
| `hero.mp4` | The hero's head-turn video (scrubbed by cursor X position, not autoplayed). |
| `hero-poster-sm.jpg` | Static first-frame fallback so the hero isn't blank while `hero.mp4` is still loading on slow/mobile connections. |
| `cards/hear.jpg`, `play.jpg`, `feel.jpg` | Product photography for the current "Hear / Play / Feel" product-card row. **This row is part of the live baseline only — see §9, it is not part of the target direction.** |

**Note on code comments:** several JS/CSS comments reference things like
`src/Hero.tsx`, `src/lib/scrollFx.ts`, and "the React source," and mention
"Lenis smooth scroll." **None of these exist.** There is no React code, no
`src/` folder, and no Lenis library loaded anywhere. The comments are
leftover authoring notes describing *what the vanilla-JS port reproduces
the behavior of*, not real files in this project. Likewise, `site.css`
contains `.lenis` / `.lenis-smooth` / `.lenis-stopped` rules that are
**never applied** by any script — vestigial, safe to ignore or clean up
later.

## 2. HTML structure / section hierarchy (CURRENT LIVE STATE, verified)

```
<header id="nav">                    floating pill nav, fixed position
<section class="hero-sec">           HERO — video + headline + ticker
<section id="idea" class="s-statement">   "The idea" statement block
<section class="marq">               infinite marquee strip
<section id="direction" class="s-dir">    dark "Our direction" 3-row block
<section id="lineup">                PRODUCTS — Hear / Play / Feel cards
<section id="sec-info">              dark 4-column info grid
<footer id="footer">                 dark footer, link columns
```

Current live nav labels: Signal (`#idea`) / Method (`#direction`) / Output
(`#lineup`) / Human (`#footer`) — abstract/poetic labels that don't
literally match the section ids. **These labels are now superseded by the
confirmed target nav (§9) and will need to be replaced along with their
section targets when implementation work begins — do not treat them as
final.**

## 3. CSS architecture (CURRENT LIVE STATE, verified)

- `:root` tokens in `site.css`: `--ease2`, `--ink:#1d1d1f`, `--mist:#f5f5f7`,
  `--steel:#86868b`, `--slate:#707070`, `--ease`, `--pad` (responsive
  horizontal page padding).
- `.glass-pill` — the shared frosted-glass button used for every CTA. Has
  its own periodic "shine" sweep animation (`pill-shine`, 4.5s loop)
  independent of hover.
- Nav (`.nav`, `.nav-pill`, `.nav-in`, `.nav-logo`, `.logo-box`):
  - Floating pill, fixed top, compacts (nav-side link groups collapse to
    width 0) on scroll-down and expands on scroll-up/near-top — driven by
    JS toggling `.is-compact` / `.is-top` / `.is-dark` classes.
  - Logo has its own dedicated hover effect: a masked diagonal light-glint
    sweep across the logo PNG's own alpha shape (`.logo-box::after`,
    `-webkit-mask:url(feelmix-logo-black.png)…`) plus a 1.05x scale.
  - The *whole pill* also has a separate "glass sheen" sweep
    (`.nav-pill::after`), gated to `.nav-pill:has(.nav-in a:hover)` — fires
    only when hovering one of the four menu words, not the logo.
  - Mobile (`<768px`): nav-side link groups are hidden; a hamburger button
    (`#menu-btn`) toggles `.nav.open`, which reveals `.nav-panel`, a
    frosted dropdown with the same four links at larger touch-friendly size.
- Hero layout:
  - Desktop (`≥768px`) uses a single scale unit `--hu: min(1vw, 1.6vh)` so
    the whole hero composition scales together, capped to a ~16:10 frame
    (`.hero-sec { height: min(100dvh, calc(62.5vw + 40px)) }`).
  - Mobile (`<768px`) hero video uses a crop/zoom hack
    (`width:208%; height:auto; transform:none`) with a separate fallback
    for 560–767px "squarish" windows (`height:72vh`).
  - Headline (`.hero-h1-c`) is two `<span class="block">` lines: an italic
    Playfair "Where ideas" line and a larger sans "become solutions." line,
    each word wrapped in `.hw` spans that fade/rise in via the `wordIn`
    keyframe (staggered by a `--i` custom property).
  - The "signal line" / ticker (`.hero-sig` → `.sig-wrap` →
    `.sig-br` + `.sig-win` → `.sig-track`): static square brackets framing
    a slow-crawling text line with misty fade-in/out edges, pixel-matched
    to a hand-drawn reference.
- `.s-statement`, `.s-dir`, `#lineup`, `#sec-info`, `.ft` — each section's
  own block of rules: big headline, lighter supporting copy that "lights
  up" via `.hl`, numbered rows with hairline reveals (`.fx-rule`).
- Reduced-motion: a consolidated `@media (prefers-reduced-motion: reduce)`
  block near the end of the `<style>` in `index.html`, plus scattered
  individual overrides in `site.css`.

## 4. JavaScript architecture (CURRENT LIVE STATE, verified — all vanilla, no libraries)

Three `<script>` blocks, all inline in `index.html`, all IIFEs:

**Block 1 — `initScrollFx()`**: a generic scroll-effects engine driven by
`data-fx` attributes:
- `data-fx="nav"` — nav compact/expand + dark-skin switching + active-link
  highlighting.
- `data-fx="mask"` — once-only word-mask reveal.
- `data-fx="fade"` — once-only fade + rise + blur-out.
- `data-fx="rule"` — once-only hairline draw.
- `data-fx="scrub"`, `"slide"`, `"stage-word"`, `"stage-img"` — **defined
  but currently unused** (no matching elements in the HTML) — inert, not
  broken.
- `data-fx="parallax"` / `"hpar"` — per-frame drift on the product-card images.
- `data-fx="hero-media"` / `"hero-text"` — hero lifts/fades on scroll-off.
- `data-fx="footer-mark"` — footer watermark rise-in.
- All disabled under `prefers-reduced-motion: reduce`.

**Block 2**:
1. Reveal-on-scroll for `.r` elements (the three product cards).
2. Custom hand-rolled lerp(0.1) wheel-scroll smoothing — **wheel-events
   only**, explicitly excludes touch (`pointer: coarse`), rewrites in-page
   anchor clicks to animate through the same loop (88px nav offset).
3. **Hero scrub** (`video#hero-video`): cursor/touch X position maps to a
   target time in the video; per-frame lerp (`LERP=0.1`) smooths toward it,
   applied via `video.currentTime` only after a confirmed `seeked` event.
   **This X-axis cursor→head-turn interaction is the single most important
   existing behavior to preserve** regardless of which content direction
   is implemented — it is explicitly called out in the brief as load-
   bearing for the whole hero concept.
   - Has a 3.5s safety-net `setTimeout` that forces the "ready" flag even
     if load events never fire (slow/metered mobile networks).

**Block 3** — ticker text injection: builds
`'marketing-minded · creatively driven · built to deliver · '`, doubled for
a seamless loop, sets it as `#sig-track`'s `textContent`. **This exact
phrase is one of the brief's candidate positioning lines — it is already
live (see §9).**

## 5. External dependencies (CURRENT LIVE STATE, verified — complete list)

- **Google Fonts** (network dependency, not self-hosted): Inter (300–700)
  and Playfair Display italic (400/500/600), via `fonts.googleapis.com` /
  `fonts.gstatic.com` with `preconnect` hints.
- Nothing else. No JS libraries (no GSAP, no Lenis, no Framer Motion, no
  Tailwind runtime) are actually loaded.

## 6. The hero "signal line" ticker — current exact implementation (CURRENT LIVE STATE)

```html
<div class="hero-sig anim fade" style="animation-delay:.85s" aria-hidden="true">
  <div class="sig-wrap">
    <span class="sig-br">[</span>
    <div class="sig-win"><div class="sig-track" id="sig-track"></div></div>
    <span class="sig-br">]</span>
  </div>
</div>
```

- `.sig-br` — static square brackets (not part of the scrolling text),
  `19.5px`, weight 400, color `#444`, flanking the window with an 8px gap.
- `.sig-win` — `181px` wide (`max-width:62vw` on narrow screens), 20px
  tall, overflow hidden, masked with a left/right fade (17%/83%) so text
  dissolves into mist at both edges.
- `.sig-track` — the crawling text, `14.5px / weight 500 / letter-spacing
  0 / color #6d6d6d`, animated via `translateX(0→-50%)` over 26s linear
  infinite, text duplicated for a seamless loop.
- Positioned `21px` below the headline.

This stays unchanged under the target direction unless the user later asks
to retune it.

## 7. Bugs found and fixed previously in this project (CURRENT LIVE STATE, both confirmed live)

1. **Mobile CSS was broken site-wide.** `site.css` had a missing closing
   `}` on the `@media (min-width:768px)` desktop-hero block, silently
   re-scoping every rule after it (nav panel, marquee, product grid,
   footer, etc.) inside that query — so none of it applied below 768px.
   **Fixed**: brace restored; verified via a before/after Playwright
   screenshot at 390×844.
2. **Hero video invisible on iOS / slow mobile networks.** The video only
   became visible once `loadeddata`/`canplay` fired, which can stall
   indefinitely on metered connections, leaving a blank hero with no
   fallback. **Fixed**: added `poster="hero-poster-sm.jpg"`, removed the
   opacity-gating entirely, added a 3.5s `setTimeout` safety net. Verified
   with the video request fully aborted (worst case) — poster held
   correctly.

Both fixes are live. No other known open bugs as of this writing.

## 8. Mobile responsiveness — current actual state (CURRENT LIVE STATE, verified, not assumed)

- **Hero**: has dedicated mobile rules (video crop hack, adjusted gradient
  fade height, adjusted footer offset). Most mobile-tuned section.
- **Nav**: real mobile pattern (hamburger → dropdown panel).
- **Ticker**: `max-width:62vw` prevents overflow; not otherwise specially
  tuned for mobile type scale.
- **Headline**: `clamp()`-based throughout, scales continuously.
- **Footer**: 4-column (`900px`+) → 2-column grid below that.
- **Product cards**: `grid-cols-1` → `md:grid-cols-3` — stacks to one
  column below `768px`; no touch-specific replacement for hover-only
  parallax/hover-scale effects.
- **Direction section**: 1 column until `900px`, then 2.
- **No dedicated mobile typography scale** beyond the shared `clamp()`
  approach.
- **No explicit touch-specific interaction work** beyond the nav dropdown
  and the (correct) touch exclusion from custom wheel-scroll smoothing.
- **Performance**: `hero.mp4` is 3.83 MB, no separate mobile-optimized
  encode, `preload="auto"` requests it eagerly regardless of connection
  type (partially mitigated by the poster). Product images use
  `loading="lazy"`; the video does not have an equivalent.

**Conclusion unchanged from the prior assessment**: mobile is functional
and has had two real bug fixes, but has not had a deliberate, holistic
mobile-first pass. This remains a high-priority unfinished area,
independent of which content direction is implemented.

## 9. Design & creative direction

### 9a. CURRENT LIVE STATE (what's actually shipped)
- A light, white, Swiss/editorial aesthetic: generous whitespace, Inter +
  italic Playfair Display pairing, monochrome palette, frosted-glass pill
  buttons, restrained micro-animations (word reveals, hairline draws,
  subtle parallax).
- A recurring "glass shine" motif (periodic diagonal light sweep) reused
  across glass-pill buttons, icon circles, the scroll-cap, and the nav
  pill — an intentional, repeated signature effect.
- Apple-Highlights-page-like product band (mist background, 28px-radius
  white cards, no drop shadows, `mix-blend-mode:multiply` product shots).
- The copy/structure currently embodies a **fictional neural-interface
  hardware brand** ("FeelmiX") with a three-product lineup (Hear/Play/Feel
  — headphones, handheld console, speakers). **This product-brand concept
  is the existing technical/visual baseline only. It is confirmed
  superseded by the target direction below and is not the site's future
  content concept.**

### 9b. TARGET CREATIVE DIRECTION — CONFIRMED (2026-12-10)

This is now the confirmed concept for the site, replacing the fictional
product-brand framing:

- The site is **Illia Tkachenko's own personal positioning website** —
  Creative Director and Founder of FeelmiX — not a product-brand landing
  page. It presents him personally: his experience, how he thinks about
  business problems, and how he brings ideas to execution. FeelmiX is
  represented as his venture/practice, not as a product catalog.
- Positioning principles (confirmed):
  - Business challenge and idea come first; technology is chosen to serve
    them, not the other way around.
  - Illia personally sets creative direction and leads projects.
  - He works independently as the core, bringing in specialists as
    projects require — **FeelmiX should not be presented as a large
    agency structure.**
  - CGI, AI, 3D and VFX are tools in his process, not the headline
    positioning themselves.
- Preferred tone (carried over from the prior brief, still confirmed):
  sophisticated, editorial, minimalist, "digitally expressive," Apple-level
  clarity without literally copying Apple's interface; avoid generic
  agency/startup aesthetics, excessive neon, gradients, glitch effects,
  decorative UI panels, or animation added for its own sake. Motion
  direction should stay **restrained** — no boot-up effects, no cursor-
  reactive lighting/ticker beyond what's already live, no logo glitches.
- Confirmed-live elements that carry forward unchanged into the target
  direction:
  - Hero headline: **"Where ideas become solutions."**
  - Ticker phrase: **"marketing-minded · creatively driven · built to
    deliver"**
  - The cursor-scrubbed hero video interaction (§4, Block 2.3).
- Candidate messaging phrases from the prior brief, still available for
  future copy (not yet placed anywhere in the live page beyond the ticker
  line above):
  - "We put technology to work."
  - "Trends are signals, not instructions."
  - "The right tool. The right idea. The right outcome."

## 10. Navigation / content structure

**CURRENT LIVE STATE:** Hero → "Signal" (`#idea`, statement block) →
marquee → "Method" (`#direction`, dark 3-row block) → "Output" (`#lineup`,
product cards) → dark info grid → "Human" (`#footer`).

**TARGET CREATIVE DIRECTION — CONFIRMED NAV (2026-12-10):**

1. **HUMAN** — personality, experience; introduces Illia and FeelmiX.
2. **PROCESS** — business thinking, marketing approach, strategy,
   working principles, how creative direction is formed.
3. **OUTPUT** — realized ideas, expertise, CGI/3D/VFX/AI, digital
   production, selected work.
4. **CONNECT** — contact and collaboration.

This supersedes both the live labels (Signal/Method/Output/Human) and the
earlier-discussed candidate (INTRO/THINKING/EXECUTION/CONTACT) — the third
name's prior ambiguity (CAPABILITIES vs. EXECUTION vs. TOOLS) is now
resolved as **OUTPUT**, which also happens to match one of the live labels
by coincidence, though its target section content ("realized ideas,
expertise, CGI/3D/VFX/AI, selected work") differs from the live `#lineup`
product-card section it currently maps to.

**Not yet decided:** exact section-by-section copy, and whether the live
`#lineup` product-card markup/CSS is reused as scaffolding for the new
OUTPUT section (selected-work cards) or replaced outright. This is an
implementation decision for the Claude Code session, not a content-
direction question — the direction itself is confirmed.

## 11. Hosting / deployment / publishing workflow (CURRENT LIVE STATE, verified)

- No external host, no CDN config, no CI — "deployment" to date is simply
  publishing new versions directly to the Claude Artifact via its
  edit/publish API. Each publish is a new immutable version in the
  artifact's own version history.
- A local on-disk working copy exists at `/home/claude/preview/` inside the
  AI assistant's ephemeral cloud workspace, used purely for Playwright
  visual QA before publishing — **this is not a deployment target** and
  does not persist independently of the chat session.
- Nothing is connected to Vercel, Netlify, GitHub Pages, or a custom
  domain. `feelmix.com` appears only as display copy in the dark info grid
  ("Domain → feelmix.com") — not a real configured domain today.

## 12. Development principles to follow going forward
- Preserve the existing HTML/CSS/JS architecture as-is.
- Do not migrate to React, Astro, or any other framework without explicit
  user approval (note: despite code comments referencing "the React
  source," there is no actual React code to migrate *from* — see §1).
- Do not introduce unnecessary dependencies.
- Avoid large refactors; work incrementally and explain proposed changes
  before making them.
- Preserve working interactions, above all the cursor-X-axis hero video
  scrub.
- Create git checkpoints/commits before substantial changes (once a repo
  exists).
- Test both desktop and mobile after any relevant change.
- Do not overwrite or remove existing assets without approval.
- Ask before making significant structural or creative changes beyond what
  is already confirmed in §9b/§10 — the user prefers controlled,
  incremental development over large autonomous redesigns.
