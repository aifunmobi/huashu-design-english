# Slide Decks: HTML Slide-Production Spec

Making slide decks is a high-frequency design task. This document explains how to make HTML slide decks well — from architecture choice to single-page design to the full path of PDF/PPTX export.

**What this skill covers**:
- **HTML presentation version (the base artifact, always required by default)** -> one HTML per page + `assets/deck_index.html` aggregator, keyboard navigation in the browser, full-screen presenting
- HTML -> PDF export -> `scripts/export_deck_pdf.mjs` / `scripts/export_deck_stage_pdf.mjs`
- HTML -> editable PPTX export -> `references/editable-pptx.md` + `scripts/html2pptx.js` + `scripts/export_deck_pptx.mjs` (HTML must be written following 4 hard constraints)

> **HTML is the base, PDF/PPTX are derivatives.** Regardless of the final delivery format, **always** make the HTML aggregated presentation version first (`index.html` + `slides/*.html`) — it is the "source" of the slide deck. PDF/PPTX are one-line-export snapshots from the HTML.
>
> **Why HTML first**:
> - Best for live presentation (full-screen on a projector / shared screen, keyboard navigation, no Keynote/PPT software dependency)
> - During development each page can be double-clicked open and verified individually, without re-running the export every time
> - It is the single upstream of PDF/PPTX export (avoids the death loop of "discover after export that HTML must change, then re-export")
> - Deliverables can be "HTML + PDF" or "HTML + PPTX" pairs; the recipient picks whichever they prefer
>
> 2026-04-22 moxt brochure proven: after finishing 13 pages of HTML + index.html aggregation, `export_deck_pdf.mjs` exported the PDF in one command with zero changes. The HTML version itself is a directly-presentable deliverable.

---

## Confirm the delivery format before you start (the hardest checkpoint)

**This decision comes before "single-file vs multi-file."** 2026-04-20 options private board project verified: **not confirming the delivery format before starting = 2-3 hours of rework.**

### Decision tree (HTML-first architecture)

All deliverables start from the same set of HTML aggregation pages (`index.html` + `slides/*.html`). The delivery format only determines the **HTML's writing constraints** and the **export command**:

```
[Always default · required] HTML aggregated presentation (index.html + slides/*.html)
   |
   |-- Just need browser presenting / local HTML archive  -> done here, max visual freedom in HTML
   |
   |-- Also need PDF (printing / sending in chat / archiving) -> run export_deck_pdf.mjs once
   |                                                                HTML can be free, no visual constraints
   |
   `-- Also need editable PPTX (colleagues will edit text)  -> from the first line of HTML, follow 4 hard constraints
                                                                run export_deck_pptx.mjs once
                                                                give up gradients / web components / complex SVG
```

### Kickoff script (copy-paste-ready)

> No matter whether the final delivery is HTML, PDF, or PPTX, I'll first build an HTML aggregated version (`index.html` plus keyboard navigation) that you can switch and present in the browser — that's the always-default base artifact. On top of that I'll ask whether you want a PDF / PPTX snapshot in addition.
>
> Which export format(s) do you need?
> - **HTML only** (presenting / archiving) -> visuals fully free
> - **Plus PDF** -> same as above, plus one export command
> - **Plus editable PPTX** (colleagues will edit text inside PPT) -> I have to follow 4 hard constraints from the first line of HTML, sacrificing some visual capabilities (no gradients, no web components, no complex SVG).

### Why "if you want PPTX, you must follow the 4 hard constraints from the start"

Editable PPTX is only possible if `html2pptx.js` can translate the DOM element-by-element into PowerPoint objects. It needs **4 hard constraints**:

1. body fixed at 960pt x 540pt (matching `LAYOUT_WIDE`, 13.333" x 7.5" — not 1920x1080px)
2. All text wrapped in `<p>`/`<h1>`-`<h6>` (no putting text directly in div, no putting primary text in `<span>`)
3. `<p>`/`<h*>` themselves cannot have background/border/shadow (move those to an outer div)
4. `<div>` cannot use `background-image` (use an `<img>` tag)
5. No CSS gradient, no web components, no complex SVG decoration

**The default visual freedom of this skill's HTML is high** — lots of spans, nested flex, complex SVG, web components (like `<deck-stage>`), CSS gradients — **almost none of these naturally satisfy html2pptx's constraints** (in practice, throwing visual-driven HTML straight at html2pptx has a pass rate < 30%).

### Cost comparison of two real paths (real-world failures, 2026-04-20)

| Path | Approach | Result | Cost |
|------|------|------|------|
| **Write HTML freely first, fix up PPTX afterward** | Single-file deck-stage + lots of SVG/span decorations | For editable PPTX, only two routes: <br>A. Hand-write hundreds of lines of pptxgenjs hardcoded coordinates<br>B. Rewrite 17 pages of HTML into Path A format | 2-3 hours of rework, and the hand-written version has **perpetual maintenance cost** (change a word in HTML, manually re-sync PPTX) |
| **Write to Path A constraints from step one** | One HTML per page + 4 hard constraints + 960x540pt | One command exports 100% editable PPTX, and the HTML can also be presented full-screen in the browser (Path A HTML is just standard browser-playable HTML) | While writing HTML, spend an extra 5 minutes thinking about "how to wrap text in `<p>`," zero rework |

### What about hybrid deliverables

User says "I want HTML presenting **and** editable PPTX" — **this isn't hybrid**, this is the PPTX requirement subsuming the HTML requirement. HTML written under Path A constraints can already be presented full-screen in the browser (just add a `deck_index.html` aggregator). **No extra cost.**

User says "I want PPTX **and** animation / web components" — **this is a real conflict**. Tell the user: editable PPTX means giving up these visual capabilities. Have them make the trade-off; don't sneak off to a hand-written pptxgenjs solution (it becomes perpetual maintenance debt).

### What if you find out PPTX is needed only after the fact (emergency rescue)

In rare cases: the HTML is already done when you discover PPTX is needed. Use the **fallback flow** (full description in the "Fallback: existing visual draft but user insists on editable PPTX" section at the end of `references/editable-pptx.md`):

1. **First choice: turn it into PDF** (visuals 100% preserved, cross-platform, recipient can view and print) — if the recipient's actual need is "presenting/archiving," PDF is the best deliverable
2. **Second choice: AI uses the visual draft as a blueprint to rewrite an editable HTML** -> export editable PPTX — preserves the design decisions about color/layout/copy, sacrifices gradients, web components, complex SVG, etc.
3. **Not recommended: hand-write pptxgenjs from scratch** — every position, font, alignment must be tweaked manually; high maintenance cost; and any later HTML edit requires a manual re-sync

Always tell the user the choices and let them decide. **Never reflexively start hand-writing pptxgenjs** — that is the last-resort fallback.

---

## Before mass production: do a 2-page showcase to lock the grammar

**As long as the deck has >=5 pages, absolutely don't write straight from page 1 to the last page.** The correct sequence, validated in real-world use on the 2026-04-22 moxt brochure:

1. Pick **the 2 page types with the largest visual difference** to do a showcase first (e.g., "cover" + "mood/quote page," or "cover" + "product showcase page")
2. Screenshot and have the user confirm the grammar (masthead / typeface / color / spacing / structure)
3. Once direction is approved, mass-produce the remaining N-2 pages, each reusing the established grammar
4. After everything is done, assemble HTML aggregation + PDF / PPTX derivatives

**Why**: writing 13 pages straight to the end -> user says "wrong direction" = 13 pages of rework. Doing a 2-page showcase first -> wrong direction = 2 pages of rework. Once visual grammar is locked, the decision space for the remaining N pages narrows dramatically — only "how to fit content into it" remains.

**Showcase page selection principle**: pick the two pages with the most different visual structures. If those two pass = all the in-between pages will pass.

| Deck type | Recommended showcase combinations |
|-----------|---------------------|
| B2B brochure / product launch | Cover + content page (philosophy / emotional page) |
| Brand launch | Cover + product feature page |
| Data report | Big-data page + analysis-conclusion page |
| Course materials | Chapter cover + specific knowledge-point page |

---

## Editorial grammar template (moxt-tested, reusable)

Suitable for B2B brochure / product launch / long-report decks. Every page reuses this structure = 13 pages visually consistent, 0 rework.

### Per-page skeleton

```
+-- masthead (top strip + horizontal line) ---------+
|  [logo 22-28px] · A Product Brochure                Issue · Date · URL |
+----------------------------------------------------+
|                                                    |
|  -- kicker (green short bar + uppercase label)     |
|  CHAPTER XX · SECTION NAME                         |
|                                                    |
|  H1 (display serif, weight 900)                    |
|  Key words separately in brand primary color       |
|                                                    |
|  Subtitle (Lora italic)                            |
|  ----------- divider line -----------              |
|                                                    |
|  [Concrete content: two-column 60/40 / 2x2 grid /  |
|   list]                                            |
|                                                    |
+----------------------------------------------------+
| section name                     XX / total        |
+----------------------------------------------------+
```

### Style conventions (copy-paste-ready)

- **H1**: display serif at weight 900 (e.g., Newsreader, EB Garamond, or Playfair Display), font-size 80-140px depending on info volume; key words separately in brand primary color (don't pile colors across the whole line)
- **Subtitle**: Lora italic 26-46px, brand signature words (e.g., "AI team") in bold + primary-color italic
- **Body**: a humanist serif (Source Serif 4, Lora, or Newsreader) 17-21px, line-height 1.75-1.85
- **Accent highlights**: in body text, mark key terms with primary-color bold; no more than 3 per page (more than that and you lose the anchor function)
- **Background**: warm rice base #FAFAFA + extremely subtle radial-gradient noise (`rgba(33,33,33,0.015)`) to add a paper feel

### The visual lead must be differentiated

If all 13 pages are "text + a screenshot," it's too monotonous. **Rotate the type of visual lead each page:**

| Visual type | Suitable section |
|---------|---------------|
| Cover typography (big type + masthead + pillar) | Cover / chapter cover |
| Single-character portrait (oversize single momo, etc.) | Introducing a single concept / character |
| Multi-character group photo / avatar cards in a row | Team / user case |
| Timeline cards in progression | Showing "long-term relationship" / "evolution" |
| Knowledge graph / connected-node diagram | Showing "collaboration" / "flow" |
| Before/After comparison cards + middle arrow | Showing "change" / "difference" |
| Product UI screenshot + outlined device frame | Specific feature display |
| Big-quote (half-page huge text) | Mood / problem / quotation page |
| Real-person avatars + quote cards (2x2 or 1x4) | User testimonials / use cases |
| Big-type back cover + URL pill button | CTA / closing |

---

## Common pitfalls (moxt real-world summary)

### 1. Emojis don't render when exported via Chromium / Playwright

Chromium doesn't ship a color-emoji font by default; during `page.pdf()` or `page.screenshot()`, emojis show as empty boxes.

**Countermeasure**: use Unicode text symbols (`✦` `✓` `✕` `→` `·` `—`) instead, or just go to plain text ("Email · 23" instead of "(emoji) 23 emails").

### 2. `export_deck_pdf.mjs` errors with `Cannot find package 'playwright'`

Cause: ESM module resolution looks for `node_modules` upward from the script's location. The script lives in `~/.claude/skills/huashu-design/scripts/`; there are no dependencies there.

**Countermeasure**: copy the script into the deck project directory (e.g., `brochure/build-pdf.mjs`), in the project root run `npm install playwright pdf-lib`, then `node build-pdf.mjs --slides slides --out output/deck.pdf`.

### 3. Google Fonts haven't finished loading before screenshot -> text falls back to a system default sans-serif

Before Playwright screenshots/PDFs, set at least `wait-for-timeout=3500` to let webfonts download and paint. Or self-host fonts in `shared/fonts/` to reduce network dependency.

### 4. Information density imbalance: content page packed too full

The first version of the moxt philosophy page used 2x2 = 4 paragraphs + 3 creeds at the bottom = 7 blocks of content — squeezed and repetitive. After changing to 1x3 = 3 paragraphs, the breathing room came right back.

**Countermeasure**: keep each page to "1 core message + 3-4 supporting points + 1 visual lead"; if it exceeds that, split into a new page. **Less is more** — the audience looks at a page for 10 seconds; giving them 1 memory hook is easier to remember than 4.

---

## Lock the architecture first: single-file or multi-file?

**This choice is the first step in making a slide deck; if you choose wrong you'll keep stepping on the same rakes. Read this section before doing anything.**

### Two architectures compared

| Dimension | Single file + `deck_stage.js` | **Multi-file + `deck_index.html` aggregator** |
|------|--------------------------|--------------------------------------|
| Code structure | One HTML, every slide is a `<section>` | One HTML per page, `index.html` aggregates via iframe |
| CSS scope | Global; one page's styles can affect all pages | Naturally isolated; each iframe is its own world |
| Verification granularity | Need JS goTo to switch to a page | Double-click an individual page to view in the browser |
| Parallel development | One file; multiple agents will conflict | Multiple agents can work on different pages in parallel, zero merge conflicts |
| Debug difficulty | One CSS error breaks the whole deck | One page's error only affects that page |
| Embedded interaction | Cross-page shared state is easy | iframes need postMessage |
| Print PDF | Built-in | Aggregator iterates iframes on beforeprint |
| Keyboard navigation | Built-in | Aggregator built-in |

### Which one? (decision tree)

```
| Q: how many pages will the deck have?
+-- <=10 pages, needs in-deck animation or cross-page interaction, pitch deck -> single file
`-- >=10 pages, academic talk, course materials, long deck, multi-agent parallel -> multi-file (recommended)
```

**Default to multi-file**. It's not a "fallback" — it's the **main path for long decks and team collaboration.** Reason: every advantage of single-file (keyboard navigation, printing, scaling) is also in multi-file, and multi-file's scope isolation and verifiability are things single-file can't recover.

### Why this rule is so hard (a real incident log)

The single-file architecture stepped on four rakes during the AI-psychology-lecture deck:

1. **CSS specificity override**: `.emotion-slide { display: grid }` (specificity 10) overrode `deck-stage > section { display: none }` (specificity 2), causing all pages to render stacked simultaneously.
2. **Shadow DOM slot rules suppressed by outer CSS**: `::slotted(section) { display: none }` couldn't withstand the outer rule overriding it; sections refused to hide.
3. **localStorage + hash navigation race**: after refresh, the page didn't jump to the hash position but stuck at the old position recorded in localStorage.
4. **Verification cost is high**: had to do `page.evaluate(d => d.goTo(n))` to screenshot a particular page — twice as slow as `goto(file://.../slides/05-X.html)`, and frequently errored.

The root cause of all four is the **single global namespace** — multi-file architecture eliminates these problems at the physical layer.

---

## Path A (default): multi-file architecture

### Directory structure

```
MyDeck/
+-- index.html              # copied from assets/deck_index.html, edit MANIFEST
+-- shared/
|   +-- tokens.css          # shared design tokens (palette / type scale / common chrome)
|   `-- fonts.html          # <link> for Google Fonts (included on every page)
`-- slides/
    +-- 01-cover.html       # each file is a complete 1920x1080 HTML
    +-- 02-agenda.html
    +-- 03-problem.html
    `-- ...
```

### Per-slide template skeleton

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>P05 · Chapter Title</title>
<link href="https://fonts.googleapis.com/css2?family=..." rel="stylesheet">
<link rel="stylesheet" href="../shared/tokens.css">
<style>
  /* Styles unique to this page. Any class name here won't pollute other pages. */
  body { padding: 120px; }
  .my-thing { ... }
</style>
</head>
<body>
  <!-- 1920x1080 content (body width/height locked in tokens.css) -->
  <div class="page-header">...</div>
  <div>...</div>
  <div class="page-footer">...</div>
</body>
</html>
```

**Key constraints**:
- `<body>` is the canvas; lay out directly on it. Don't wrap with `<section>` or another wrapper.
- `width: 1920px; height: 1080px` is locked by the `body` rule in `shared/tokens.css`.
- Reference `shared/tokens.css` for shared design tokens (palette, type scale, page-header/footer, etc.).
- The font `<link>` is written per-page (importing fonts separately is cheap, and it ensures each page can be opened standalone).

### Aggregator: `deck_index.html`

**Just copy from `assets/deck_index.html`**. You only need to change one place — the `window.DECK_MANIFEST` array, listing every slide's filename and human-readable label in order:

```js
window.DECK_MANIFEST = [
  { file: "slides/01-cover.html",    label: "Cover" },
  { file: "slides/02-agenda.html",   label: "Agenda" },
  { file: "slides/03-problem.html",  label: "Problem statement" },
  // ...
];
```

The aggregator has built in: keyboard navigation (Left/Right/Home/End/digit keys/P print), scale + letterbox, bottom-right counter, localStorage memory, hash jumping, print mode (iterates iframes and outputs PDF page-by-page).

### Single-page verification (the killer advantage of multi-file architecture)

Every slide is an independent HTML. **Once a page is done, double-click it open in the browser:**

```bash
open slides/05-personas.html
```

Playwright screenshots also `goto(file://.../slides/05-personas.html)` directly, no JS jumping required, no interference from other pages' CSS. This makes "edit a little, verify a little" essentially zero-cost.

### Parallel development

Split each slide's task to a different agent and run them simultaneously — HTML files are independent, no merge conflicts. For long decks this parallelism compresses production time to 1/N.

### What to put in `shared/tokens.css`

Only put things **truly shared across pages**:

- CSS variables (palette, type scale, spacing scale)
- Canvas locks like `body { width: 1920px; height: 1080px; }`
- `.page-header` / `.page-footer` — chrome that's identical across pages

**Don't** drop single-page layout classes here — that regresses to the single-file global-pollution problem.

---

## Path B (small decks): single file + `deck_stage.js`

Suitable for <=10 pages, when cross-page shared state is needed (e.g., a React tweaks panel that controls all pages), or for pitch deck demos that demand extreme compactness.

### Basic usage

1. Read the contents of `assets/deck_stage.js`, embed in HTML's `<script>` (or `<script src="deck_stage.js">`)
2. In body, wrap slides with `<deck-stage>`
3. The script tag must be placed after `</deck-stage>` (see hard constraints below)

```html
<body>

  <deck-stage>
    <section>
      <h1>Slide 1</h1>
    </section>
    <section>
      <h1>Slide 2</h1>
    </section>
  </deck-stage>

  <!-- Correct: script after deck-stage -->
  <script src="deck_stage.js"></script>

</body>
```

### Script-position hard constraint (real failure 2026-04-20)

**Don't put `<script src="deck_stage.js">` inside `<head>`.** Even if it can define `customElements` while in `<head>`, the parser triggers `connectedCallback` as soon as it parses the `<deck-stage>` opening tag — at that point the child `<section>`s haven't been parsed, `_collectSlides()` returns an empty array, the counter shows `1 / 0`, and all pages render stacked simultaneously.

**Three compliant ways** (pick one):

```html
<!-- Recommended: script after </deck-stage> -->
</deck-stage>
<script src="deck_stage.js"></script>

<!-- Also fine: script in head with defer -->
<head><script src="deck_stage.js" defer></script></head>

<!-- Also fine: module scripts are naturally defer -->
<head><script src="deck_stage.js" type="module"></script></head>
```

`deck_stage.js` already has built-in `DOMContentLoaded`-deferred collection defenses, so even with the script in head it won't blow up entirely — but `defer` or putting it at the bottom of body is the cleaner approach, avoiding reliance on the defense branch.

### Single-file architecture's CSS trap (must read)

The most common pitfall in single-file architecture is **the `display` property being stolen by single-page styles**.

Common wrong pose 1 (writing `display: flex` directly on section):

```css
/* External CSS specificity 2, overrides shadow DOM's ::slotted(section){display:none} (also 2) */
deck-stage > section {
  display: flex;            /* All pages render stacked simultaneously! */
  flex-direction: column;
  padding: 80px;
  ...
}
```

Common wrong pose 2 (section has a higher-specificity class):

```css
.emotion-slide { display: grid; }   /* specificity: 10, even worse */
```

Both make **all slides render stacked simultaneously** — the counter may show `1 / 10` pretending to be normal, but visually page 1 covers page 2 covers page 3.

### Starter CSS (copy when starting; don't fall in the trap)

**`section` itself** only manages "visible/invisible"; **layout (flex/grid etc.) goes on `.active`:**

```css
/* Only define non-display common styles on section */
deck-stage > section {
  background: var(--paper);
  padding: 80px 120px;
  overflow: hidden;
  position: relative;
  /* Do NOT write display here! */
}

/* Lock "non-active = hidden" — specificity + weight double belt-and-braces */
deck-stage > section:not(.active) {
  display: none !important;
}

/* Only the active page declares the needed display + layout */
deck-stage > section.active {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* Print mode: all pages should display, override :not(.active) */
@media print {
  deck-stage > section { display: flex !important; }
  deck-stage > section:not(.active) { display: flex !important; }
}
```

Alternative: **put the single-page flex/grid on an inner wrapper `<div>`** and let section itself only ever toggle `display: block/none`. This is the cleanest approach:

```html
<deck-stage>
  <section>
    <div class="slide-content flex-layout">...</div>
  </section>
</deck-stage>
```

### Custom dimensions

```html
<deck-stage width="1080" height="1920">
  <!-- 9:16 portrait -->
</deck-stage>
```

---

## Slide Labels

Both deck_stage and deck_index label every page (counter display). Give them **more meaningful** labels:

**Multi-file**: in `MANIFEST`, write `{ file, label: "04 Problem statement" }`
**Single-file**: on the section, add `<section data-screen-label="04 Problem Statement">`

**Key: slide numbers start at 1, not at 0.**

When a user says "slide 5," they mean the 5th slide, never array position `[4]`. Humans don't think 0-indexed.

---

## Speaker Notes

**Don't add by default**; only add when the user explicitly requests them.

With speaker notes, you can reduce on-slide text to a minimum and focus on impactful visuals — the notes carry the full script.

### Format

**Multi-file**: in the `<head>` of `index.html`, write:

```html
<script type="application/json" id="speaker-notes">
[
  "Script for slide 1...",
  "Script for slide 2...",
  "..."
]
</script>
```

**Single-file**: same place.

### Notes writing essentials

- **Complete**: not an outline; the actual words you'd speak
- **Conversational**: how you'd actually talk, not written prose
- **Aligned**: the Nth array entry corresponds to the Nth slide
- **Length**: 200-400 words is best
- **Emotional line**: mark stresses, pauses, emphasis points

---

## Slide Design Patterns

### 1. Establish a system (mandatory)

After exploring the design context, **state the system you'll use out loud first**:

```markdown
Deck system:
- Background colors: max 2 (90% white + 10% dark section divider)
- Type: display in Instrument Serif, body in Geist Sans
- Rhythm: section dividers full-bleed colored + white text, regular slides white background
- Imagery: hero slides use full-bleed photo, data slides use chart

I'll work to this system; tell me if anything's wrong.
```

After the user confirms, proceed.

### 2. Common slide layouts

- **Title slide**: solid background + huge title + subtitle + author/date
- **Section divider**: colored background + chapter number + chapter title
- **Content slide**: white background + title + 1-3 bullet points
- **Data slide**: title + big chart/number + brief explanation
- **Image slide**: full-bleed photo + small caption at the bottom
- **Quote slide**: whitespace + huge quote + attribution
- **Two-column**: left/right comparison (vs / before-after / problem-solution)

Use at most 4-5 layouts in a single deck.

### 3. Scale (emphasized again)

- Body text minimum **24px**, ideal 28-36px
- Title **60-120px**
- Hero text **180-240px**
- Slides are seen from 10 meters away — text needs to be large enough

### 4. Visual rhythm

A deck needs **intentional variety**:

- Color rhythm: mostly white background + occasional colored section divider + occasional dark sections
- Density rhythm: a few text-heavy + a few image-heavy + a few quote-with-whitespace
- Type-size rhythm: normal titles + occasional giant hero text

**Don't make every slide look the same** — that's a PPT template, not design.

### 5. Spatial breathing (must read for data-dense pages)

**The most common beginner trap**: cramming all available info into one page.

Information density is not effective communication. Academic / lecture decks especially need restraint:

- List/matrix pages: don't draw all N items at the same size. Use **primary/secondary layering** — the 5 you'll cover today are large and lead, the remaining 16 are smaller as background hint.
- Big-number pages: the number itself is the visual lead. The surrounding caption should be no more than 3 lines, otherwise the audience's eyes ping-pong.
- Quote pages: leave whitespace between the quote and the attribution; don't squash them together.

Self-audit against "is the data the lead?" and "is the text crammed together?" — refine until the whitespace makes you slightly uncomfortable.

---

## Print to PDF

**Multi-file**: `deck_index.html` already handles the `beforeprint` event and outputs PDF page-by-page.

**Single-file**: `deck_stage.js` handles the same.

The print styles are written; no need to write extra `@media print` CSS.

---

## Export to PPTX / PDF (self-serve scripts)

HTML-first is the first-class citizen. But users often need PPTX/PDF deliverables. Two general scripts are provided that **work with any multi-file deck**, located under `scripts/`:

### `export_deck_pdf.mjs` — export vector PDF (multi-file architecture)

```bash
node scripts/export_deck_pdf.mjs --slides <slides-dir> --out deck.pdf
```

**Features**:
- Text **stays vector** (copyable, searchable)
- 100% visual fidelity (Playwright's bundled Chromium renders, then prints)
- **Doesn't require changing a single character of HTML**
- Each slide gets its own `page.pdf()`, then `pdf-lib` merges them

**Dependencies**: `npm install playwright pdf-lib`

**Limitation**: PDFs can't have text edited again — to change text, edit the HTML.

### `export_deck_stage_pdf.mjs` — single-file deck-stage architecture only

**When to use**: the deck is a single HTML file + `<deck-stage>` web component wrapping N `<section>`s (Path B architecture). Here `export_deck_pdf.mjs`'s "one `page.pdf()` per HTML" approach won't work, and you need this dedicated script.

```bash
node scripts/export_deck_stage_pdf.mjs --html deck.html --out deck.pdf
```

**Why we can't reuse export_deck_pdf.mjs** (real failures, 2026-04-20):

1. **Shadow DOM beats `!important`**: deck-stage's shadow CSS contains `::slotted(section) { display: none }` (only the active one is `display: block`). Even setting `@media print { deck-stage > section { display: block !important } }` in the light DOM can't override it — after `page.pdf()` triggers print media, Chromium's final render only contains the active page, so **the entire PDF has 1 page** (a duplicate of the current active slide).

2. **Looping goto only outputs 1 page per cycle**: the intuitive fix — "for each `#slide-N`, navigate once and `page.pdf({pageRanges:'1'})`" — also fails. Because outside shadow DOM, the print CSS rule `deck-stage > section { display: block }` is overridden, the final render is always the first section in the list (not the page you navigated to). 17 loops produce 17 copies of the P01 cover.

3. **absolute children jump to the next page**: even after successfully forcing all sections to render, if a section is `position: static`, its absolute `cover-footer`/`slide-footer` children position relative to the initial containing block — when the section is forced to 1080px height in print, the absolute footer can be pushed to the next page (manifesting as PDF having 1 more page than there are sections, with the extra page containing only an orphan footer).

**Fix strategy** (already implemented in the script):

```js
// After loading HTML, use page.evaluate to lift sections out of the deck-stage slot,
// reattach them to a normal div under body, with inline styles ensuring position:relative + fixed dimensions
await page.evaluate(() => {
  const stage = document.querySelector('deck-stage');
  const sections = Array.from(stage.querySelectorAll(':scope > section'));
  document.head.appendChild(Object.assign(document.createElement('style'), {
    textContent: `
      @page { size: 1920px 1080px; margin: 0; }
      html, body { margin: 0 !important; padding: 0 !important; }
      deck-stage { display: none !important; }
    `,
  }));
  const container = document.createElement('div');
  sections.forEach(s => {
    s.style.cssText = 'width:1920px!important;height:1080px!important;display:block!important;position:relative!important;overflow:hidden!important;page-break-after:always!important;break-after:page!important;background:#F7F4EF;margin:0!important;padding:0!important;';
    container.appendChild(s);
  });
  // Disable page break on the last page to avoid a trailing blank page
  sections[sections.length - 1].style.pageBreakAfter = 'auto';
  sections[sections.length - 1].style.breakAfter = 'auto';
  document.body.appendChild(container);
});

await page.pdf({ width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
```

**Why this works**:
- Lifting sections out of the shadow DOM slot into a normal div in the light DOM completely bypasses the `::slotted(section) { display: none }` rule
- Inline `position: relative` makes absolute children position relative to the section, so they don't overflow
- `page-break-after: always` makes the browser print each section to its own page
- `:last-child` no-page-break avoids a trailing blank page

**Note when verifying with `mdls -name kMDItemNumberOfPages`**: macOS Spotlight metadata is cached; after rewriting a PDF you must run `mdimport file.pdf` to force a refresh, otherwise it shows the old page count. Use `pdfinfo` or `pdftoppm` to count files for a real count.

---

### `export_deck_pptx.mjs` — export editable PPTX

```bash
# Single mode: text frames are natively editable (fonts may fall back to system fonts)
node scripts/export_deck_pptx.mjs --slides <dir> --out deck.pptx
```

How it works: `html2pptx` reads computedStyle element-by-element and translates DOM into PowerPoint objects (text frame / shape / picture). Text becomes real text frames — double-click to edit in PPT.

**Hard constraints** (HTML must satisfy these or the page is skipped; full details in `references/editable-pptx.md`):
- All text must be inside `<p>`/`<h1>`-`<h6>`/`<ul>`/`<ol>` (no naked-text divs)
- `<p>`/`<h*>` themselves cannot have background/border/shadow (place those on an outer div)
- Don't use `::before`/`::after` to insert decorative text (pseudo-elements can't be lifted)
- inline elements (span/em/strong) cannot have margin
- Don't use CSS gradient (not renderable)
- div cannot use `background-image` (use `<img>`)

The script has a built-in **automatic preprocessor** — it auto-wraps "naked text inside leaf divs" into `<p>` (preserving class). This handles the most common violation (naked text). But other violations (border on p, margin on span, etc.) still require source HTML compliance.

**Font-fallback caveat**:
- Playwright uses webfonts to measure text-box dimensions; PowerPoint/Keynote renders with native fonts
- When they differ, you get **overflow or misalignment** — every page must be eyeballed
- Recommend installing the HTML's fonts on the target machine, or fallback to `system-ui`

**Don't take this path for visual-priority scenarios** -> use `export_deck_pdf.mjs` to make a PDF instead. PDF has 100% visual fidelity, vector, cross-platform, searchable text — it's the true home for visual-priority decks, not some "non-editable compromise."

### Make HTML export-friendly from the start

For the most reliable deck performance: **write HTML to the editable 4 hard constraints from the start**. Then `export_deck_pptx.mjs` can pass everything directly. The extra cost is small:

```html
<!-- Bad -->
<div class="title">Key findings</div>

<!-- Good (wrap in p, class inherited) -->
<p class="title">Key findings</p>

<!-- Bad (border on p) -->
<p class="stat" style="border-left: 3px solid red;">41%</p>

<!-- Good (border on outer div) -->
<div class="stat-wrap" style="border-left: 3px solid red;">
  <p class="stat">41%</p>
</div>
```

### When to choose which

| Scenario | Recommendation |
|------|------|
| For an organizer / archival storage | **PDF** (universal, high fidelity, searchable text) |
| Sending to collaborators for text tweaks | **PPTX editable** (accept font fallback) |
| Live presenting, no content edits | **PDF** (vector fidelity, cross-platform) |
| HTML is the primary presentation medium | Just play it in the browser; export is just a backup |

## The deep path to editable PPTX export (long-term projects only)

If your deck will be maintained long-term, edited repeatedly, and worked on by a team — recommend **writing HTML to html2pptx constraints from the start**, so `export_deck_pptx.mjs` can pass everything directly. See `references/editable-pptx.md` for details (4 hard constraints + HTML template + common-error cheatsheet + fallback flow for existing visual drafts).

---

## FAQ

**Multi-file: a page in iframe won't open / blank**
-> Check whether the `MANIFEST`'s `file` path is correct relative to `index.html`. Use browser DevTools to see whether the iframe's src is directly accessible.

**Multi-file: one page's styles conflict with another's**
-> Impossible (iframes are isolated). If it feels like a conflict, it's caching — Cmd+Shift+R hard refresh.

**Single-file: multiple slides render stacked**
-> CSS specificity issue. See the "Single-file architecture's CSS trap" section above.

**Single-file: scaling looks wrong**
-> Check whether all slides are direct children of `<deck-stage>` as `<section>`. There must be no `<div>` wrapper in between.

**Single-file: want to jump to a specific slide**
-> Add a hash to the URL: `index.html#slide-5` jumps to the 5th slide.

**Both architectures: text positions inconsistent across screens**
-> Use fixed dimensions (1920x1080) and `px` units; don't use `vw`/`vh` or `%`. Scaling is handled centrally.

---

## Verification checklist (must pass before deck completion)

1. [ ] Open `index.html` (or main HTML) directly in browser; check the cover has no broken images and fonts have loaded
2. [ ] Press the right-arrow key through every page; no blank pages, no layout breaks
3. [ ] Press P for print preview; each page is exactly one A4 (or 1920x1080) with no cropping
4. [ ] Pick 3 random pages, Cmd+Shift+R hard-refresh, localStorage memory works correctly
5. [ ] Playwright batch screenshot (single-page architecture: iterate `slides/*.html`; single-file: switch via goTo), eyeball them
6. [ ] Search for `TODO` / `placeholder` leftovers; confirm they're cleaned up
