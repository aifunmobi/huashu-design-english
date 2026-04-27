# Editable PPTX Export: HTML Hard Constraints + Sizing Decisions + Common Mistakes

This document covers the path of using `scripts/html2pptx.js` + `pptxgenjs` to translate HTML element-by-element into truly editable PowerPoint text frames. It is also the only path supported by `export_deck_pptx.mjs`.

> **Core prerequisite**: To take this path, the HTML must follow the 4 constraints below from line one. **Don't write it first and convert later** — retrofitting will trigger 2-3 hours of rework (verified the hard way on the 2026-04-20 options private board project).
>
> When visual freedom takes priority (animations / web components / CSS gradients / complex SVG), switch to the PDF path (`export_deck_pdf.mjs` / `export_deck_stage_pdf.mjs`). **Don't** expect pptx export to deliver both visual fidelity and editability — this is a physical constraint of the PPTX file format itself (see "Why the 4 Constraints Aren't Bugs but Physical Constraints" at the end).

---

## Canvas Size: Use 960×540pt (LAYOUT_WIDE)

PPTX units are **inch** (physical size), not px. Decision rule: the body's computedStyle dimensions must **match the presentation layout's inch dimensions** (±0.1", enforced by `validateDimensions` in `html2pptx.js`).

### 3 Candidate Sizes Compared

| HTML body | Physical size | Corresponding PPT layout | When to choose |
|---|---|---|---|
| **`960pt × 540pt`** | **13.333″ × 7.5″** | **pptxgenjs `LAYOUT_WIDE`** | ✅ **Default recommendation** (modern PowerPoint 16:9 standard) |
| `720pt × 405pt` | 10″ × 5.625″ | Custom | Only when the user specifies the "older PowerPoint Widescreen" template |
| `1920px × 1080px` | 20″ × 11.25″ | Custom | ❌ Non-standard; fonts look abnormally small after projection |

**Don't think of HTML size as resolution.** PPTX is a vector document — the body size determines the **physical size**, not the sharpness. Oversized bodies (20″×11.25″) won't make text crisper — they just make pt font sizes look small relative to the canvas, which actually looks worse when projected or printed.

### Three Equivalent Body Declarations

```css
body { width: 960pt;  height: 540pt; }    /* Clearest, recommended */
body { width: 1280px; height: 720px; }    /* Equivalent, px-friendly */
body { width: 13.333in; height: 7.5in; }  /* Equivalent, inch-intuitive */
```

Matching pptxgenjs code:

```js
const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';  // 13.333 × 7.5 inch, no custom needed
```

---

## 4 Hard Constraints (Violations Throw Errors)

`html2pptx.js` translates HTML DOM elements into PowerPoint objects one by one. PowerPoint's format constraints projected onto HTML = the 4 rules below.

### Rule 1: DIVs Cannot Contain Raw Text — Wrap with `<p>` or `<h1>`-`<h6>`

```html
<!-- ❌ Wrong: text directly inside div -->
<div class="title">Q3 revenue grew 23%</div>

<!-- ✅ Correct: text inside <p> or <h1>-<h6> -->
<div class="title"><h1>Q3 revenue grew 23%</h1></div>
<div class="body"><p>New users are the main driver</p></div>
```

**Why**: PowerPoint text must live inside a text frame, and text frames correspond to HTML's paragraph-level elements (p/h*/li). A bare `<div>` has no corresponding text container in PPTX.

**You also cannot use `<span>` to carry primary text** — span is an inline element and can't independently align as a text frame. Span can only be **nested inside p/h\*** to apply local styling (bold, color change).

### Rule 2: CSS Gradients Aren't Supported — Use Solid Colors Only

```css
/* ❌ Wrong */
background: linear-gradient(to right, #FF6B6B, #4ECDC4);

/* ✅ Correct: solid color */
background: #FF6B6B;

/* ✅ If multi-color stripes are necessary, use flex children with their own solid colors */
.stripe-bar { display: flex; }
.stripe-bar div { flex: 1; }
.red   { background: #FF6B6B; }
.teal  { background: #4ECDC4; }
```

**Why**: PowerPoint shape fill only supports solid/gradient-fill, but pptxgenjs's `fill: { color: ... }` only maps to solid. Going through PowerPoint native gradient requires a different structure that the toolchain currently doesn't support.

### Rule 3: Background/Border/Shadow Belong on DIVs, Not Text Tags

```html
<!-- ❌ Wrong: <p> has background color -->
<p style="background: #FFD700; border-radius: 4px;">Key content</p>

<!-- ✅ Correct: outer div carries background/border, <p> only handles text -->
<div style="background: #FFD700; border-radius: 4px; padding: 8pt 12pt;">
  <p>Key content</p>
</div>
```

**Why**: In PowerPoint, shape (rectangle/rounded rectangle) and text frame are two separate objects. HTML's `<p>` only translates to a text frame — backgrounds/borders/shadows belong to the shape and must be written on **the div wrapping the text**.

### Rule 4: DIVs Cannot Use `background-image` — Use the `<img>` Tag

```html
<!-- ❌ Wrong -->
<div style="background-image: url('chart.png')"></div>

<!-- ✅ Correct -->
<img src="chart.png" style="position: absolute; left: 50%; top: 20%; width: 300pt; height: 200pt;" />
```

**Why**: `html2pptx.js` only extracts image paths from `<img>` elements; it doesn't parse CSS `background-image` URLs.

---

## Path A HTML Template Skeleton

One independent HTML file per slide, scope-isolated from each other (avoiding the CSS pollution of single-file decks).

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 960pt; height: 540pt;           /* ⚠️ Must match LAYOUT_WIDE */
    font-family: system-ui, -apple-system, "PingFang SC", sans-serif;
    background: #FEFEF9;                    /* Solid color, no gradients */
    overflow: hidden;
  }
  /* DIVs handle layout/background/border */
  .card {
    position: absolute;
    background: #1A4A8A;                    /* Background on the DIV */
    border-radius: 4pt;
    padding: 12pt 16pt;
  }
  /* Text tags only handle font styling, no background/border */
  .card h2 { font-size: 24pt; color: #FFFFFF; font-weight: 700; }
  .card p  { font-size: 14pt; color: rgba(255,255,255,0.85); }
</style>
</head>
<body>

  <!-- Title area: outer div for positioning, inner text tags -->
  <div style="position: absolute; top: 40pt; left: 60pt; right: 60pt;">
    <h1 style="font-size: 36pt; color: #1A1A1A; font-weight: 700;">Headlines should be assertions, not topic words</h1>
    <p style="font-size: 16pt; color: #555555; margin-top: 10pt;">Subtitle adds context</p>
  </div>

  <!-- Content card: div carries background, h2/p carry text -->
  <div class="card" style="top: 130pt; left: 60pt; width: 240pt; height: 160pt;">
    <h2>Point One</h2>
    <p>Brief explanation text</p>
  </div>

  <!-- List: use ul/li, not manual • characters -->
  <div style="position: absolute; top: 320pt; left: 60pt; width: 540pt;">
    <ul style="font-size: 16pt; color: #1A1A1A; padding-left: 24pt; list-style: disc;">
      <li>First key point</li>
      <li>Second key point</li>
      <li>Third key point</li>
    </ul>
  </div>

  <!-- Illustration: use the <img> tag, not background-image -->
  <img src="illustration.png" style="position: absolute; right: 60pt; top: 110pt; width: 320pt; height: 240pt;" />

</body>
</html>
```

---

## Common Errors Reference

| Error message | Cause | Fix |
|---------|------|---------|
| `DIV element contains unwrapped text "XXX"` | Raw text inside a div | Wrap text in `<p>` or `<h1>`-`<h6>` |
| `CSS gradients are not supported` | Used linear/radial-gradient | Switch to solid color, or split into flex children |
| `Text element <p> has background` | `<p>` tag has a background color | Wrap in `<div>` to carry the background; `<p>` only for text |
| `Background images on DIV elements are not supported` | div used background-image | Switch to an `<img>` tag |
| `HTML content overflows body by Xpt vertically` | Content exceeds 540pt | Reduce content or shrink font size, or `overflow: hidden` to clip |
| `HTML dimensions don't match presentation layout` | body size and pres layout don't match | Use `960pt × 540pt` body with `LAYOUT_WIDE`; or use defineLayout for custom dimensions |
| `Text box "XXX" ends too close to bottom edge` | Large-font `<p>` is < 0.5 inch from body bottom | Move it up, leave bottom padding; PPT typically clips part of the bottom |

---

## Basic Workflow (3 Steps to PPTX)

### Step 1: Write Each Page as Independent HTML Following the Constraints

```
MyDeck/
├── slides/
│   ├── 01-cover.html    # Each file is a complete 960×540pt HTML
│   ├── 02-agenda.html
│   └── ...
└── illustration/        # All images referenced by <img>
    ├── chart1.png
    └── ...
```

### Step 2: Write build.js Calling `html2pptx.js`

```js
const pptxgen = require('pptxgenjs');
const html2pptx = require('../scripts/html2pptx.js');  // This skill's script

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';  // 13.333 × 7.5 inch, matches HTML's 960×540pt

  const slides = ['01-cover.html', '02-agenda.html', '03-content.html'];
  for (const file of slides) {
    await html2pptx(`./slides/${file}`, pres);
  }

  await pres.writeFile({ fileName: 'deck.pptx' });
})();
```

### Step 3: Open and Inspect

- Open the exported PPTX in PowerPoint/Keynote
- Double-click any text — it should be directly editable (if it's an image, Rule 1 was violated)
- Verify overflow: each page should fit within the body, not be clipped

---

## This Path vs Other Options (When to Choose What)

| Need | Pick |
|------|------|
| Coworkers will edit text in the PPTX / handoff to non-technical people for further editing | **This path** (editable, requires writing HTML to the 4 constraints from scratch) |
| Presentation only / archive only, no further edits | `export_deck_pdf.mjs` (multi-file) or `export_deck_stage_pdf.mjs` (single-file deck-stage), produces vector PDF |
| Visual freedom takes priority (animations, web components, CSS gradients, complex SVG), accepts non-editable | **PDF** (same as above) — PDF preserves fidelity and is cross-platform, more appropriate than "image-PPTX" |

**Never run html2pptx on visually-freeform HTML and expect it to work** — empirically, visually-driven HTML has < 30% pass rate, and retrofitting page by page is slower than rewriting. For these scenarios produce a PDF, don't force PPTX.

---

## Fallback: Pre-existing Visual Mockup but the User Insists on Editable PPTX

Occasionally you'll hit this scenario: you/the user already wrote a visually-driven HTML (gradients, web components, complex SVG, the works), and PDF would be the right format, but the user explicitly says "no, it must be editable PPTX."

**Don't run `html2pptx` and pray for it to pass** — empirically, visually-driven HTML has <30% pass rate on html2pptx, and the remaining 70% throws errors or distorts. The correct fallback is:

### Step 1 · Communicate Limitations Up Front (Transparent Communication)

In one sentence, tell the user three things:

> "Your current HTML uses [list specifically: gradients / web components / complex SVG / ...], so converting directly to editable PPTX will fail. I have two options:
> - A. **Export PDF** (recommended) — visuals 100% preserved; the recipient can view and print but not edit text
> - B. **Take the visual mockup as the blueprint and rewrite an editable HTML version** (preserving design decisions on color/layout/copy, but reorganizing the HTML structure under the 4 hard constraints, **sacrificing** gradients, web components, complex SVG, and other visual capabilities) → then export editable PPTX
>
> Which one would you like?"

Don't downplay option B — make clear **what will be lost**. Let the user make the tradeoff.

### Step 2 · If the User Picks B: AI Rewrites Proactively, Don't Make the User Do It

The doctrine here is: **the user supplies design intent; you translate it into a compliant implementation**. Don't make the user learn the 4 hard constraints and rewrite themselves.

Principles to follow when rewriting:
- **Preserve**: color system (primary/secondary/neutral), information hierarchy (title/subtitle/body/caption), core copy, layout skeleton (top-middle-bottom / two-column / grid), pacing
- **Downgrade**: CSS gradient → solid color or flex segments, web component → paragraph-level HTML, complex SVG → simplified `<img>` or solid geometry, shadow → remove or reduce to very subtle, custom font → snap to system fonts
- **Rewrite**: raw text → wrap in `<p>` / `<h*>`, `background-image` → `<img>` tag, background/border on `<p>` → wrap in outer div to carry it

### Step 3 · Produce a Comparison Checklist (Transparent Delivery)

After rewriting, give the user a before/after comparison so they know which visual details were simplified:

```
Original design → editable version adjustments
- Title area purple gradient → solid #5B3DE8 primary background
- Data card shadow → removed (replaced with 2pt outline for separation)
- Complex SVG line chart → simplified to <img> PNG (rendered from HTML screenshot)
- Hero web component animation → static first frame (web components can't be translated)
```

### Step 4 · Export & Dual-Format Delivery

- `editable` HTML version → run `scripts/export_deck_pptx.mjs` to produce editable PPTX
- **Recommended: also keep** the original visual mockup → run `scripts/export_deck_pdf.mjs` to produce a high-fidelity PDF
- Deliver both formats: PDF for visual fidelity + PPTX for editability, each doing its job

### When to Refuse Option B Outright

In some cases the rewrite cost is too high; advise the user to drop editable PPTX:
- The HTML's core value is animation or interaction (after rewriting only the static first frame remains, losing 50%+ of the information)
- More than 30 pages — rewrite cost exceeds 2 hours
- The visual design depends heavily on precise SVG / custom filters (after rewriting, it barely resembles the original)

In this case tell the user: "The rewrite cost on this deck is too high; I recommend PDF over PPTX. If the recipient really requires pptx format, accept that visuals will be substantially simplified — would you like to switch to PDF?"

---

## Why the 4 Constraints Aren't Bugs but Physical Constraints

These 4 aren't laziness on the part of `html2pptx.js`'s author — they're projections of **PowerPoint file format (OOXML) constraints themselves** onto HTML:

- In PPTX, text must live in a text frame (`<a:txBody>`), corresponding to paragraph-level HTML elements
- PPTX shape and text frame are two separate objects — you can't draw a background and write text on the same element
- PPTX shape fill has limited gradient support (only certain preset gradients, no arbitrary CSS angle gradients)
- PPTX picture objects must reference real image files, not CSS properties

Once you understand this, **don't expect the tool to get smarter** — the HTML must adapt to the PPTX format, not the other way around.
