# Cinematic Patterns · Best Practices for Workflow Demos

> 5 key patterns to upgrade from "PPT animation" to "launch-event-grade cinematic."
> Distilled from the two cinematic demos in the 2026-04 "Talking About Skills" deck (Nuwa workflow + Darwin workflow), empirically reproducible.

---

## 0 · What This Document Solves

When you need to make a "demo animation that shows a workflow" (typical scenarios: skill workflows, product onboarding, API call flows, agent task execution), there are two common approaches:

| Paradigm | What it looks like | Consequence |
|---|---|---|
| **PPT animation** (bad) | step 1 fade in → step 2 fade in → step 3 fade in, 4 boxes laid out on the same screen | Audience feels "this is just a PPT with fade effects," no wow moment |
| **Cinematic** (good) | scene-based — focuses on one thing at a time; transitions between scenes are dissolve / focus pull / morph | Audience feels "this is a product launch clip" and wants to screenshot and share |

The root of the difference is **not animation technique** — it's the **narrative paradigm**. This document explains how to upgrade from the former to the latter.

---

## 1 · Five Core Patterns

### Pattern A · Dashboard + Cinematic Overlay Two-Layer Structure

**Problem**: a pure cinematic defaults to a black screen + a ▶ button — if the user flips to this page and doesn't click, they see nothing.

**Solution**:
```
DEFAULT state (always visible): full static workflow dashboard
  └── Audience instantly sees how this skill / workflow runs

POINT ▶ trigger (overlay floats up): 22-second cinematic
  └── Auto fades back to DEFAULT after playback

```

**Implementation key points**:
- `.dash` is visible by default, `.cinema` defaults to `opacity: 0; pointer-events: none`
- `.play-cta` is a small gold button in the bottom-right (not a giant central overlay)
- Click → `cinema.classList.add('show')` + `dash.classList.add('hide')`
- Run once with `requestAnimationFrame` (not a loop); when finished, `endCinematic()` reverses the state

**Anti-pattern**: default = giant central ▶ overlay covering everything — the page is blank until clicked.

---

### Pattern B · Scene-based, NOT Step-based

**Problem**: splitting an animation into "step 1 appears → step 2 appears → ..." is PPT thinking.

**Solution**: split into 5 scenes; each scene is **an independent shot**, full-screen, focusing on only one thing:

| Scene type | Job | Duration |
|---|---|---|
| 1 · Invoke | User input triggers it (terminal typewriter) | 3-4s |
| 2 · Process | Visualization of the core workflow (unique visual language) | 5-6s |
| 3 · Result/Insight | The key product distilled (visualized) | 4-5s |
| 4 · Output | Actual artifact display (file / diff / numbers) | 3-4s |
| 5 · Hero Reveal | Closing hero moment (large text + value proposition) | 4-5s |

**Total ≈ 22 seconds** — this is the tested golden length:
- Less than 18s: PMs aren't even in the zone before it ends
- More than 25s: they lose patience
- 22s is just enough to "hook → unfold → close → leave an impression"

**Implementation key points**:
- `T = { DURATION: 22.0, s1_in: [0, 0.7], s2_in: [3.8, 4.6], ... }` global timeline
- A single `requestAnimationFrame(render)` runs the opacity / transform calculations for all scenes
- Don't use a setTimeout chain (easy to break, hard to debug)
- Easing must use `expoOut` / `easeOut` / cubic-bezier — **no linear**

---

### Pattern C · Each Demo's Visual Language Must Be Independent

**Problem**: after finishing the first cinematic, you get lazy on the second and reuse the same template (same orbit + pentagon + typewriter + hero big text), only swapping the copy.

**Consequence**: the audience sees that the two skills "look exactly alike," which effectively says "these two skills aren't different."

**Solution**: each workflow's core metaphor differs, so the visual language must differ.

**Comparison case**:

| Dimension | Nuwa (distill people) | Darwin (optimize skills) |
|---|---|---|
| Core metaphor | Collect → distill → write | Loop → evaluate → ratchet |
| Visual motion | Float / radiate / pentagon | Loop / ascend / contrast |
| Scene 2 | 3D Orbit · 8 dossiers floating in a perspective ellipse | Spin Loop · token runs 5 laps along a 6-node circular ring |
| Scene 3 | Pentagon · 5 tokens radiate from center | v1 vs v5 · side-by-side diff (red version vs gold version) |
| Scene 4 | SKILL.md typewriter | Hill-Climb · full-screen curve drawing |
| Scene 5 hero | "21 minutes" serif italic large text | Spinning gear ⚙ + "KEPT +1.1" gold tag |

**Decision criterion**: cover the copy and look only at the visuals — can you tell which demo it is? If you can't, that's laziness.

---

### Pattern D · Use AI-Generated Real Assets, Not Emoji or Hand-Drawn SVG

**Problem**: 3D orbit / gallery scenes need asset fragments to float; emoji (📚🎤) are ugly and unbranded; hand-drawn SVG book spines never look like real books.

**Solution**: use `huashu-gpt-image` to generate one 4×2 grid mega-image (8 theme-related items · white background · 60px breathing space · unified style), and use `extract_grid.py --mode bbox` to cut into 8 independent transparent PNGs.

**Prompt key points** (detailed prompt patterns in the `huashu-gpt-image` skill):
- IP anchoring ("1960s Caltech archive aesthetic" / "Hearthstone-style consistent treatment")
- White background (easy to cut; gray background looks moodier but the transparent extraction is hard)
- 4×2, not 5×5 (avoids the last-row compression bug)
- Persona finishing ("You are a Wired magazine curator preparing an exhibition photo")

**Anti-pattern**: emoji as icons, CSS silhouettes in place of product images.

---

### Pattern E · BGM + SFX Dual Track

**Problem**: animation without sound — the audience subconsciously feels "this looks like a cheap demo."

**Solution**: BGM long bed + 11 SFX cues.

**Universal SFX cue recipe** (applicable to workflow demos):

| Time | SFX | Trigger |
|---|---|---|
| 0.10s | whoosh | Terminal rises from below |
| 3.0s | enter | Typewriter completes, hits enter |
| 4.0s | slide-in | Scene 2 elements enter |
| 5-9s × 5 | sparkle | Key process beats (each generation / each token / each data point) |
| 14s | click | Cut to output scene |
| 17.8s | logo-reveal | Hero reveal moment |
| typewriter | type | Triggered every 2 characters (don't make density too high) |

**Frequency separation**: BGM volume 0.32 (low-frequency floor), SFX volume 0.55 (mid-high punch), sparkle 0.7 (must stand out), logo-reveal 0.85 (the strongest hero moment).

**User control**:
- A ▶ launch overlay is required (browser autoplay restrictions)
- A small mute button in the top-right (user can mute anytime)
- Don't make it "auto-blares the moment they flip to this page"

---

## 2 · Static Dashboard Design Principles

The dashboard is Layer 1 of the two-layer structure — PMs can understand the skill without clicking ▶.

**Layout**: 3-column grid (or 1 large + 2 small); each panel solves one problem:

| Panel type | Solves what | Case |
|---|---|---|
| **Pipeline / Flow Diagram** | "What is this skill's workflow?" | Nuwa 4-stage pipeline · Darwin autoresearch loop |
| **Snapshot / State** | "What does the actual data look like?" | Darwin 8-dimension rubric snapshot |
| **Trajectory / Evolution** | "How does it change across runs?" | Darwin 5-generation hill-climb curve |
| **Examples / Gallery** | "What has it produced before?" | Nuwa 21 personas gallery |
| **Strip · Example I/O** | "What goes in → what comes out" | Nuwa example strip: `› nuwa distill feynman → feynman.skill (21 min)` |

**Key constraints**:
- Information density must be sufficient (each panel must carry differentiated info)
- But don't pad with data slop (every number must mean something)
- Color matches the cinematic (same family — switching between them isn't jarring)

---

## 3 · Debugging and Development Tools

Any long animation requires three dev tools, otherwise debugging will explode.

### Tool 1 · `?seek=N` Freeze at Second N

```js
const seek = parseFloat(params.get('seek'));
if (!isNaN(seek)) {
  started = true; muted = true;
  frozenT = seek;  // render() uses this t instead of elapsed
  cinema.classList.add('show'); dash.classList.add('hide');
}

// Inside render():
let t = frozenT !== null ? frozenT : (elapsed % T.DURATION);
```

Usage: `http://.../slide.html?seek=12` jumps directly to the frame at second 12 — no waiting for playback.

### Tool 2 · `?autoplay=1` Skips the ▶ Overlay

Useful for playwright auto-screenshot tests, and for force-starting when embedded as iframe.

### Tool 3 · Manual REPLAY Button

Small button in the top-right; users / debuggers can replay any number of times. CSS:

```css
.replay{position:absolute;top:18px;right:18px;background:rgba(212,165,116,0.1);
  border:1px solid rgba(212,165,116,0.3);color:#D4A574;
  font-family:monospace;font-size:10px;letter-spacing:.28em;text-transform:uppercase;
  padding:6px 12px;border-radius:1px;cursor:pointer;backdrop-filter:blur(6px);z-index:6}
```

---

## 4 · iframe Embedding Pitfalls (If Cinematic Is Embedded in a Deck)

### Pitfall 1 · The Parent Window's Click Zone Intercepts Buttons Inside the iframe

If the deck index.html adds "left/right 22vw transparent click-zones for paging," it'll **cover the ▶ play button inside the iframe** — user clicks on the button get swallowed as "next page."

**Fix**: add `top: 12vh; bottom: 25vh` to the click zone, leaving the top and bottom 25% un-intercepted, so the central ▶ and bottom-right ▶ inside the iframe are clickable.

### Pitfall 2 · After iframe Steals Focus, Keyboard Events Are Lost

Once the user clicks into the iframe, focus is inside it, and the parent window doesn't receive ←/→ key events.

**Fix**:
```js
iframe.addEventListener('load', () => {
  // Inject keyboard forwarder
  const doc = iframe.contentDocument;
  doc.addEventListener('keydown', (e) => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, ... }));
  });
  // Pull focus back to the parent window after click
  doc.addEventListener('click', () => setTimeout(() => window.focus(), 0));
});
```

### Pitfall 3 · file:// vs https:// Behavior Differences

A cinematic that tested fine on local file:// can break after deployment because:
- Under file://, the iframe contentDocument is same-origin
- Under https:// (same host) it's also same-origin, but audio autoplay restrictions are stricter

**Fix**:
- Before deploying, test locally over HTTP using `python3 -m http.server`
- BGM must wait for the user to click ▶ before calling `bgm.play()`; don't play immediately on page-load

---

## 5 · Anti-Pattern Quick Reference

| ❌ Anti-pattern | ✅ Right pattern |
|---|---|
| Default = black screen ▶ overlay | Default = static dashboard, ▶ is auxiliary |
| 4 steps fade-in horizontally on the same screen | 5 scenes, full-screen cuts, each focusing on one thing |
| Reuse template, swap copy across demos | Each demo has its own visual language (cover the copy and you can still tell them apart) |
| emoji / hand-drawn SVG as assets | gpt-image-2 mega-image + extract_grid cutout |
| No BGM, no SFX | BGM + 11 SFX cues, dual-track |
| Schedule via setTimeout chain | requestAnimationFrame + global T timeline object |
| Linear animation | Expo / cubic-bezier easing |
| No dev tools | `?seek=N` + `?autoplay=1` + REPLAY button |
| Buttons in iframe swallowed by parent click zone | Click zone has top/bottom margins to give buttons space |

---

## 6 · Time Budget

Following these patterns, a complete cinematic demo (with dashboard):

| Task | Time |
|---|---|
| Design 5-scene narrative + visual language | 30 min (be careful — this determines independence) |
| Dashboard static layout + content | 1 hour |
| Cinematic 5 scenes implementation | 1.5 hours |
| Audio cues timing tuning + replay button | 30 min |
| Playwright screenshot validation of 5 key moments | 15 min |
| **Single demo total** | **3-4 hours** |

A second demo reuses the framework, but **its visual language must be independent** — about 2-3 hours.
