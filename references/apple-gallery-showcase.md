# Apple Gallery Showcase · Gallery Display Wall Animation Style

> Inspiration: Claude Design site hero video + Apple product page "showcase wall" arrangement
> Production origin: huashu-design release hero v5
> Use cases: **product launch hero animations, skill capability demos, portfolio showcases** — any scenario where you need to display "many high-quality outputs" simultaneously while guiding the audience's attention

---

## Trigger Decision: When to Use This Style

**Fits**:
- 10+ real outputs to display on the same screen (PPT, App, web pages, infographics)
- Audience is professional (developers, designers, PMs), sensitive to "craft"
- Desired tone is "restrained, exhibition-like, premium, spatial"
- Need both focus and global view simultaneously (see detail without losing the whole)

**Doesn't fit**:
- Single-product focus (use frontend-design's product hero template)
- Emotion-driven / strongly story-driven animations (use timeline-narrative templates)
- Small screens / portrait (tilted perspective blurs at small sizes)

---

## Core Visual Tokens

```css
:root {
  /* Light gallery palette */
  --bg:         #F5F5F7;   /* Main canvas base — Apple website gray */
  --bg-warm:    #FAF9F5;   /* Warm cream variant */
  --ink:        #1D1D1F;   /* Primary text */
  --ink-80:     #3A3A3D;
  --ink-60:     #545458;
  --muted:      #86868B;   /* Secondary text */
  --dim:        #C7C7CC;
  --hairline:   #E5E5EA;   /* Card 1px border */
  --accent:     #D97757;   /* Terracotta orange — Claude brand */
  --accent-deep:#B85D3D;

  --serif-cn: "Noto Serif SC", "Songti SC", Georgia, serif;
  --serif-en: "Source Serif 4", "Tiempos Headline", Georgia, serif;
  --sans:     "Inter", -apple-system, "PingFang SC", system-ui;
  --mono:     "JetBrains Mono", "SF Mono", ui-monospace;
}
```

**Key principles**:
1. **Never use a pure black background**. Black makes the work look like a film, not "a work output that could be adopted"
2. **Terracotta orange is the only chromatic accent** — everything else is grayscale + white
3. **Three-font stack** (serif EN + serif CN + sans + mono) creates a "publication" feel rather than an "internet product" feel

---

## Core Layout Patterns

### 1. Floating Cards (The Basic Unit of the Whole Style)

```css
.gallery-card {
  background: #FFFFFF;
  border-radius: 14px;
  padding: 6px;                          /* Padding is the "matting paper" */
  border: 1px solid var(--hairline);
  box-shadow:
    0 20px 60px -20px rgba(29, 29, 31, 0.12),   /* Main shadow, soft and long */
    0 6px 18px -6px rgba(29, 29, 31, 0.06);     /* Second-layer near-light, creates the floating feel */
  aspect-ratio: 16 / 9;                  /* Unified slide ratio */
  overflow: hidden;
}
.gallery-card img {
  width: 100%; height: 100%;
  object-fit: cover;
  border-radius: 9px;                    /* Slightly smaller corner radius than card, visual nesting */
}
```

**Anti-pattern**: don't tile to the edges (no padding, no border, no shadow) — that's an infographic density expression, not an exhibition.

### 2. 3D Tilted Showcase Wall

```css
.gallery-viewport {
  position: absolute; inset: 0;
  overflow: hidden;
  perspective: 2400px;                   /* Deeper perspective; tilt isn't exaggerated */
  perspective-origin: 50% 45%;
}
.gallery-canvas {
  width: 4320px;                         /* Canvas = 2.25× viewport */
  height: 2520px;                        /* Leave room for pan */
  transform-origin: center center;
  transform: perspective(2400px)
             rotateX(14deg)              /* Tilt back */
             rotateY(-10deg)             /* Turn left */
             rotateZ(-2deg);             /* Slight tilt to break perfect alignment */
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 40px;
  padding: 60px;
}
```

**Parameter sweet spot**:
- rotateX: 10-15deg (more starts to look like a wedding VIP backdrop)
- rotateY: ±8-12deg (left-right symmetry)
- rotateZ: ±2-3deg (the human touch — "this wasn't placed by a machine")
- perspective: 2000-2800px (under 2000 fish-eyes, over 3000 approaches orthographic)

### 3. 2×2 Four-Corner Convergence (Selection Scene)

```css
.grid22 {
  display: grid;
  grid-template-columns: repeat(2, 800px);
  gap: 56px 64px;
  align-items: start;
}
```

Each card slides in from its corresponding corner (tl/tr/bl/br) toward the center + fades in. Matching `cornerEntry` vectors:

```js
const cornerEntry = {
  tl: { dx: -700, dy: -500 },
  tr: { dx:  700, dy: -500 },
  bl: { dx: -700, dy:  500 },
  br: { dx:  700, dy:  500 },
};
```

---

## Five Core Animation Patterns

### Pattern A · Four-Corner Convergence (0.8-1.2s)

4 elements slide in from the viewport corners while scaling 0.85→1.0, with ease-out. Good for "show multi-direction options" openings.

```js
const inP = easeOut(clampLerp(t, start, end));
card.style.transform = `translate3d(${(1-inP)*ce.dx}px, ${(1-inP)*ce.dy}px, 0) scale(${0.85 + 0.15*inP})`;
card.style.opacity = inP;
```

### Pattern B · Selected Card Scales Up + Others Slide Out (0.8s)

The selected card scales 1.0→1.28 while others fade out + blur + drift back to corners:

```js
// Selected
card.style.transform = `translate3d(${cellDx*outP}px, ${cellDy*outP}px, 0) scale(${1 + 0.28*easeOut(zoomP)})`;
// Unselected
card.style.opacity = 1 - outP;
card.style.filter = `blur(${outP * 1.5}px)`;
```

**Key**: unselected ones blur, not just fade. Blur simulates depth of field, visually "pushing" the selected one forward.

### Pattern C · Ripple Expansion (1.7s)

From center outward, each card fades in with distance-based delay + scales from 1.25x to 0.94x ("the camera pulls back"):

```js
const col = i % COLS, row = Math.floor(i / COLS);
const dc = col - (COLS-1)/2, dr = row - (ROWS-1)/2;
const dist = Math.sqrt(dc*dc + dr*dr);
const delay = (dist / maxDist) * 0.8;
const localT = Math.max(0, (t - rippleStart - delay) / 0.7);
card.style.opacity = easeOut(Math.min(1, localT));

// Meanwhile overall scale 1.25→0.94
const galleryScale = 1.25 - 0.31 * easeOut(rippleProgress);
```

### Pattern D · Sinusoidal Pan (Continuous Drift)

Combine sine waves with linear drift to avoid the "has-a-start-has-an-end" loop feel of marquee:

```js
const panX = Math.sin(panT * 0.12) * 220 - panT * 8;    // Drift left horizontally
const panY = Math.cos(panT * 0.09) * 120 - panT * 5;    // Drift up vertically
const clampedX = Math.max(-900, Math.min(900, panX));   // Prevent edge exposure
```

**Parameters**:
- Sine period `0.09-0.15 rad/s` (slow, ~30-50s per swing)
- Linear drift `5-8 px/s` (slower than a blink)
- Amplitude `120-220 px` (large enough to feel, small enough not to dizzy)

### Pattern E · Focus Overlay (Focal Switch)

**Key design**: the focus overlay is a **flat element** (not tilted), floating over the tilted canvas. The selected slide scales from its tile position (~400×225) to the screen center (960×540), while the background canvas doesn't tilt-change but **darkens to 45%**:

```js
// Focus overlay (flat, centered)
focusOverlay.style.width = (startW + (endW - startW) * focusIntensity) + 'px';
focusOverlay.style.height = (startH + (endH - startH) * focusIntensity) + 'px';
focusOverlay.style.opacity = focusIntensity;

// Background cards dim but remain visible (key! don't 100% mask)
card.style.opacity = entryOp * (1 - 0.55 * focusIntensity);   // 1 → 0.45
card.style.filter = `brightness(${1 - 0.3 * focusIntensity})`;
```

**Sharpness rules**:
- The Focus overlay's `<img>` `src` must point directly to the original; **don't reuse the gallery's compressed thumbnail**
- Preload all originals into a `new Image()[]` array
- The overlay's own `width/height` is computed per frame; the browser resamples the original each frame

---

## Timeline Architecture (Reusable Skeleton)

```js
const T = {
  DURATION: 25.0,
  s1_in: [0.0, 0.8],    s1_type: [1.0, 3.2],  s1_out: [3.5, 4.0],
  s2_in: [3.9, 5.1],    s2_hold: [5.1, 7.0],  s2_out: [7.0, 7.8],
  s3_hold: [7.8, 8.3],  s3_ripple: [8.3, 10.0],
  panStart: 8.6,
  focuses: [
    { start: 11.0, end: 12.7, idx: 2  },
    { start: 13.3, end: 15.0, idx: 3  },
    { start: 15.6, end: 17.3, idx: 10 },
    { start: 17.9, end: 19.6, idx: 16 },
  ],
  s4_walloff: [21.1, 21.8], s4_in: [21.8, 22.7], s4_hold: [23.7, 25.0],
};

// Core easing
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
function lerp(time, start, end, fromV, toV, easing) {
  if (time <= start) return fromV;
  if (time >= end) return toV;
  let p = (time - start) / (end - start);
  if (easing) p = easing(p);
  return fromV + (toV - fromV) * p;
}

// Single render(t) function reads timestamp, writes all elements
function render(t) { /* ... */ }
requestAnimationFrame(function tick(now) {
  const t = ((now - startMs) / 1000) % T.DURATION;
  render(t);
  requestAnimationFrame(tick);
});
```

**Architectural essence**: **all state is derived from the timestamp t** — no state machine, no setTimeout. This way:
- Jumping to any moment via `window.__setTime(12.3)` works instantly (handy for playwright frame-by-frame capture)
- Looping is naturally seamless (t mod DURATION)
- Any frame can be frozen during debugging

---

## Texture Details (Easily Overlooked but Critical)

### 1. SVG Noise Texture

Light backgrounds suffer most from feeling "too flat." Layer a very faint fractalNoise:

```html
<style>
.stage::before {
  content: '';
  position: absolute; inset: 0;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.078  0 0 0 0 0.078  0 0 0 0 0.074  0 0 0 0.035 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  opacity: 0.5;
  pointer-events: none;
  z-index: 30;
}
</style>
```

You don't notice it's there — until you remove it.

### 2. Corner Brand Mark

```html
<div class="corner-brand">
  <div class="mark"></div>
  <div>HUASHU · DESIGN</div>
</div>
```

```css
.corner-brand {
  position: absolute; top: 48px; left: 72px;
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--muted);
}
```

Only appears during the gallery scene, fades in and out. Like a museum exhibit label.

### 3. Brand Closing Wordmark

```css
.brand-wordmark {
  font-family: var(--sans);
  font-size: 148px;
  font-weight: 700;
  letter-spacing: -0.045em;   /* Negative letter-spacing is key, packs text tightly into a logotype */
}
.brand-wordmark .accent {
  color: var(--accent);
  font-weight: 500;           /* Accent character is actually thinner — visual contrast */
}
```

`letter-spacing: -0.045em` is the standard Apple product page large-text technique.

---

## Common Failure Modes

| Symptom | Cause | Fix |
|---|---|---|
| Looks like a PPT template | Cards have no shadow / hairline | Add two layers of box-shadow + 1px border |
| Tilt feels cheap | Used only rotateY, no rotateZ | Add ±2-3deg rotateZ to break perfect alignment |
| Pan feels "stuttery" | Used setTimeout or CSS keyframes loop | Use rAF + sin/cos continuous functions |
| Text unclear during focus | Reused low-res gallery tile | Independent overlay + direct original src |
| Background too empty | Pure `#F5F5F7` | Layer SVG fractalNoise at 0.5 opacity |
| Type feels too "internet" | Only Inter | Add Serif (one CN, one EN) + mono — three stacks |

---

## References

- Complete implementation sample: `/Users/alchain/Documents/Writing/01-WeChat-Articles/Project/2026.04-huashu-design-launch/Visuals/hero-animation-v5.html`
- Original inspiration: claude.ai/design hero video
- Aesthetic references: Apple product pages, Dribbble shot collection pages

When you encounter an animation requirement around "displaying multiple high-quality outputs," copy the skeleton from this file directly — swap content + tune timing.
