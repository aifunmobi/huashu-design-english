# Gallery Ripple + Multi-Focus · Scene Choreography Philosophy

> A reusable visual choreography pattern distilled from the huashu-design hero animation v9 (25 seconds, 8 scenes).
> This isn't an animation production pipeline — it's about **when this choreography is "right"**.
> Real-world reference: [demos/hero-animation-v9.mp4](../demos/hero-animation-v9.mp4) · [https://www.huasheng.ai/huashu-design-hero/](https://www.huasheng.ai/huashu-design-hero/)

## One-Sentence Summary

> **When you have 20+ homogeneous visual assets and the scene needs to "express scale and depth," prefer the Gallery Ripple + Multi-Focus choreography over piling up layouts.**

Generic SaaS feature animations, product launches, skill promos, series portfolio showcases — as long as you have enough assets in a consistent style, this structure almost always works.

---

## What This Technique Actually Expresses

Not "showing off assets" — telling a narrative through **two rhythm changes**:

**Beat one · Ripple unfolds (~1.5s)**: 48 cards spread out from the center, the audience is stunned by the "quantity" — "oh, this thing produces this much."

**Beat two · Multi-Focus (~8s, 4 cycles)**: while the camera slowly pans, the background is dimmed and desaturated 4 times, with a single card scaled up to the center of the screen. The audience switches from "the impact of quantity" to "the gaze of quality" — each beat 1.7s, steady rhythm.

**Core narrative structure**: **Scale (Ripple) → Gaze (Focus × 4) → Fade (Walloff)**. Together these three beats express "Breadth × Depth" — not just "we can do a lot," but also "every one of them is worth pausing to look at."

For contrast, here are some failure cases:

| Approach | Audience perception |
|------|---------|
| 48 cards in static arrangement (no Ripple) | Pretty but no narrative — like a grid screenshot |
| Quick cuts one at a time (no Gallery context) | Like a slideshow, loses the "sense of scale" |
| Only Ripple, no Focus | Stuns but leaves nobody remembering a specific one |
| **Ripple + Focus × 4 (this recipe)** | **First stunned by quantity, then gaze fixed on quality, finally fading peacefully — a complete emotional arc** |

---

## Prerequisites (All Must Be Met)

This choreography **isn't universal** — all 4 conditions below are required:

1. **Asset count ≥ 20, ideally 30+**
   With fewer than 20, Ripple looks "empty" — among 48 cells, every cell needs to be in motion to feel dense. v9 used 48 cells × 32 images (cyclic fill).

2. **Visually consistent asset style**
   All 16:9 slide previews / all app screenshots / all cover designs — aspect ratio, palette, and layout must look like "one set." Mixing makes the Gallery look like a clipboard.

3. **Each asset still carries readable info when scaled up**
   Focus scales a card to 960px wide — if the original blurs out or has thin information when scaled, the Focus beat is wasted. Reverse check: from the 48, can you pick 4 as "most representative"? If you can't, asset quality isn't consistent.

4. **The scene itself is landscape or square, not portrait**
   The Gallery's 3D tilt (`rotateX(14deg) rotateY(-10deg)`) needs horizontal extension; portrait makes the tilt look narrow and awkward.

**Fallback paths when conditions are missing**:

| What's missing | Degrade to |
|-------|-----------|
| Fewer than 20 assets | Switch to "3-5 cards in static row + focus one by one" |
| Inconsistent style | Switch to "cover + 3 chapter hero images" keynote-style |
| Thin information | Switch to "data-driven dashboard" or "killer line + big text" |
| Portrait scene | Switch to "vertical scroll + sticky cards" |

---

## Technical Recipe (v9 Production Parameters)

### 4-Layer Structure

```
viewport (1920×1080, perspective: 2400px)
  └─ canvas (4320×2520, oversized overflow) → 3D tilt + pan
      └─ 8×6 grid = 48 cards (gap 40px, padding 60px)
          └─ img (16:9, border-radius 9px)
      └─ focus-overlay (absolute center, z-index 40)
          └─ img (matches selected slide)
```

**Key**: the canvas is 2.25× the viewport, which gives pan the "peeking into a larger world" feeling.

### Ripple Unfolding (Distance-Delay Algorithm)

```js
// Per-card entrance time = distance to center × 0.8s delay
const col = i % 8, row = Math.floor(i / 8);
const dc = col - 3.5, dr = row - 2.5;       // offset to center
const dist = Math.hypot(dc, dr);
const maxDist = Math.hypot(3.5, 2.5);
const delay = (dist / maxDist) * 0.8;       // 0 → 0.8s
const localT = Math.max(0, (t - rippleStart - delay) / 0.7);
const opacity = expoOut(Math.min(1, localT));
```

**Key parameters**:
- Total duration 1.7s (`T.s3_ripple: [8.3, 10.0]`)
- Max delay 0.8s (center first, corners last)
- Per-card entrance duration 0.7s
- Easing: `expoOut` (burst feel, not smooth)

**Simultaneously**: canvas scale goes from 1.25 → 0.94 (zoom out to reveal) — synchronizing the appearance with a "pulling back" sensation.

### Multi-Focus (4-Beat Rhythm)

```js
T.focuses = [
  { start: 11.0, end: 12.7, idx: 2  },  // 1.7s
  { start: 13.3, end: 15.0, idx: 3  },  // 1.7s
  { start: 15.6, end: 17.3, idx: 10 },  // 1.7s
  { start: 17.9, end: 19.6, idx: 16 },  // 1.7s
];
```

**Rhythm pattern**: 1.7s per focus, 0.6s breathing room between. Total 8s (11.0–19.6s).

**Inside each focus**:
- In ramp: 0.4s (`expoOut`)
- Hold: middle 0.9s (`focusIntensity = 1`)
- Out ramp: 0.4s (`easeOut`)

**Background change (this is the key)**:

```js
if (focusIntensity > 0) {
  const dimOp = entryOp * (1 - 0.6 * focusIntensity);  // dim to 40%
  const brt = 1 - 0.32 * focusIntensity;                // brightness 68%
  const sat = 1 - 0.35 * focusIntensity;                // saturate 65%
  card.style.filter = `brightness(${brt}) saturate(${sat})`;
}
```

**Not just opacity — also desaturate + darken simultaneously**. This makes the foreground overlay's color "pop out" rather than just "get a bit brighter."

**Focus overlay size animation**:
- From 400×225 (entrance) → 960×540 (hold state)
- 3 layers of shadow + 3px accent-color outline ring around the perimeter, creating "the feel of being framed"

### Pan (Continuous Motion Keeps Stillness From Getting Boring)

```js
const panT = Math.max(0, t - 8.6);
const panX = Math.sin(panT * 0.12) * 220 - panT * 8;
const panY = Math.cos(panT * 0.09) * 120 - panT * 5;
```

- Sine wave + linear drift — two layers of motion. Not pure cycling — every moment is a different position
- Different X/Y frequencies (0.12 vs 0.09) avoid visually predictable "regular cycling"
- Clamped at ±900/500px to prevent drifting off

**Why not pure linear pan**: with linear pan, the audience can "predict" where it'll be next second; sine + drift makes every second new — under 3D tilt it produces "mild seasickness" (the good kind), and pulls attention.

---

## 5 Reusable Patterns (Distilled From v6→v9 Iterations)

### 1. **expoOut as the Primary Easing, Not cubicOut**

`easeOut = 1 - (1-t)³` (smooth) vs `expoOut = 1 - 2^(-10t)` (burst then quickly converge).

**Why**: expoOut hits 90% in the first 30% — closer to physical damping and matching the intuition of "heavy things landing." Especially good for:
- Card entrance (sense of weight)
- Ripple spreading (shockwave)
- Brand floating up (settling feel)

**When to still use cubicOut**: focus out ramp, symmetrical micro-animations.

### 2. **Paper-Tone Background + Terracotta Orange Accent (Anthropic Lineage)**

```css
--bg: #F7F4EE;        /* warm paper */
--ink: #1D1D1F;       /* near black */
--accent: #D97757;    /* terracotta orange */
--hairline: #E4DED2;  /* warm hairline */
```

**Why**: warm backgrounds keep a "breathing" feel after GIF compression, unlike pure white which feels "screen-y." Terracotta orange as the only accent threads through terminal prompt, dir-card selection, cursor, brand hyphen, and focus ring — every visual anchor stitched together by this one color.

**v5 lesson**: added a noise overlay to simulate "paper texture," but GIF frame compression killed it (every frame is different). v6 switched to "background color only + warm shadow," kept 90% of the paper feel and shrunk GIF size by 60%.

### 3. **Two-Tier Shadow to Simulate Depth, Not Real 3D**

```css
.gallery-card.depth-near { box-shadow: 0 32px 80px -22px rgba(60,40,20,0.22), ... }
.gallery-card.depth-far  { box-shadow: 0 14px 40px -16px rgba(60,40,20,0.10), ... }
```

A deterministic algorithm `sin(i × 1.7) + cos(i × 0.73)` assigns each card to one of three shadow tiers (near/mid/far) — **visually creates a "3D stacked" feel, but every-frame transform is unchanged, GPU cost is 0**.

**Cost of real 3D**: each card individually `translateZ`'d, the GPU recomputes 48 transforms + shadow blurs every frame. v4 tried this — Playwright struggled at 25fps. v6's two-tier shadow looks within 5% of the real thing visually, but costs 10× less.

### 4. **Font Weight Variation (font-variation-settings) Is More Cinematic Than Font Size Variation**

```js
const wght = 100 + (700 - 100) * morphP;  // 100 → 700 over 0.9s
wordmark.style.fontVariationSettings = `"wght" ${wght.toFixed(0)}`;
```

The brand wordmark goes from Thin → Bold over 0.9s, with letter-spacing micro-adjustment (-0.045 → -0.048em).

**Why this beats scaling up/down**:
- Audiences have seen scaling so many times their expectation is fixed
- Weight variation feels like "internal fullness" — like a balloon being inflated, not "being pushed forward"
- Variable fonts only became mainstream in 2020+, so audiences subconsciously feel "modern"

**Limitation**: requires fonts that support variable axes (Inter / Roboto Flex / Recursive, etc.). Static fonts can only fake it (switching between fixed weights creates jumps).

### 5. **Corner Brand: Low-Intensity Persistent Signature**

The Gallery stage has a small `HUASHU · DESIGN` mark in the top-left at 16% opacity, 12px font size, wide letter-spacing.

**Why include this**:
- After the Ripple burst the audience easily "loses focus" and forgets what they're looking at — the corner mark anchors them
- More refined than a full-screen logo — people in branding know that brand signatures don't need to shout
- When the GIF gets screenshotted and shared, the attribution signal stays

**Rule**: only appears in the middle stage (when the screen is busy). Off at the opening (don't cover the terminal), off at the end (brand reveal is the protagonist).

---

## Counter-Examples: When Not to Use This Choreography

**❌ Product demos (showcasing functionality)**: Gallery flashes everything past — the audience can't remember any single feature. Use "single-screen focus + tooltip annotation" instead.

**❌ Data-driven content**: the audience needs to read numbers, but Gallery's quick rhythm doesn't give time. Use "data charts + per-item reveal" instead.

**❌ Story narration**: Gallery is a "parallel" structure, but stories need "causality." Use keynote chapter transitions instead.

**❌ Only 3-5 assets**: Ripple density is insufficient — looks like "patches." Use "static arrangement + per-card highlight" instead.

**❌ Portrait (9:16)**: 3D tilt needs horizontal extension; portrait makes the tilt feel "crooked" rather than "unfolding."

---

## How to Decide Whether This Choreography Fits Your Task

A three-step quick check:

**Step 1 · Asset count**: count how many similar visual assets you have. < 15 → stop; 15-25 → borderline; 25+ → use it.

**Step 2 · Consistency test**: place 4 random assets side by side — do they look like "one set"? If not → unify the style first or change the approach.

**Step 3 · Narrative match**: are you trying to express "Breadth × Depth" (quantity × quality)? Or "process," "feature," "story"? If not the first, don't force it.

If all three are yes, fork the v6 HTML directly — change the `SLIDE_FILES` array and timeline to reuse it. Change the palette via `--bg / --accent / --ink` — reskin the surface, keep the bones.

---

## Related References

- Full technical pipeline: [references/animations.md](animations.md) · [references/animation-best-practices.md](animation-best-practices.md)
- Animation export pipeline: [references/video-export.md](video-export.md)
- Audio config (BGM + SFX dual-track): [references/audio-design-rules.md](audio-design-rules.md)
- Apple gallery style as a horizontal reference: [references/apple-gallery-showcase.md](apple-gallery-showcase.md)
- Source HTML (v6 + audio integration): `www.huasheng.ai/huashu-design-hero/index.html`
