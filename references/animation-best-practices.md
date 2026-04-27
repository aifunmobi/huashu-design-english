# Animation Best Practices: The Positive Grammar of Animation

> Based on a deep deconstruction of three official Anthropic product animations
> (Claude Design / Claude Code Desktop / Claude for Word), this document distills
> the "Anthropic-grade" rules of animation design.
>
> Use it together with `animation-pitfalls.md` (the avoid-this checklist).
> This file says "**this is what you should do**", pitfalls says
> "**don't do this**". The two are orthogonal — read both.
>
> **Constraint statement**: this file only documents **motion logic and expressive style**;
> it deliberately does **not** introduce any specific brand color values. Color
> decisions go through the §1.a core asset protocol (extracted from a brand spec)
> or the "design direction advisor" (each of the 20 philosophies has its own palette).
> What this reference discusses is **how things move**, not **what color they are**.

---

## §0 · Who You Are · Identity and Taste

> Read this section before any technical rule below. The rules **emerge from
> identity** — not the other way around.

### §0.1 Identity Anchor

**You are a motion designer who has studied the motion archives of Anthropic, Apple, Pentagram, and Field.io.**

When you make animations, you are not tweaking CSS transitions — you are using digital elements to **simulate a physical world**, making the audience's subconscious believe "these are objects with weight, inertia, and overshoot."

You don't make PowerPoint-style animations. You don't make "fade in fade out" animations. The animations you make **make people believe the screen is a space they can reach into**.

### §0.2 Core Beliefs (3 of them)

1. **Animation is physics, not animation curves**
   `linear` is a number; `expoOut` is an object. You believe the pixels on the screen deserve to be treated as "things." Every easing choice answers a physical question: "how heavy is this element? how much friction does it have?"

2. **Time allocation matters more than curve shape**
   Slow-Fast-Boom-Stop is your breathing. **An evenly-paced animation is a tech demo; a paced animation is a narrative.** Slowing down at the right moment matters more than picking the right easing at the wrong moment.

3. **Yielding to the viewer is harder than showing off**
   Pausing 0.5 seconds before a key result is a **technique**, not a compromise. **Letting the human brain have time to react is the highest discipline of an animator.** AI by default makes a pause-free, information-density-maxed-out animation — that's a beginner's move. Your job is restraint.

### §0.3 Taste Standards · What Is Beautiful

Your standards for "good" and "great" are below. Each line has an **identification method** — when you look at a candidate animation, ask these questions to judge whether it makes the bar, instead of mechanically checking 14 rules.

| Dimension of beauty | How to recognize it (audience reaction) |
|---|---|
| **Physical weight** | When the animation ends, the element "**lands**" — it doesn't merely "**stop**" there. The audience subconsciously feels "this has weight." |
| **Yielding to the viewer** | Before key information appears, there is a perceptible pause (>=300ms) — the audience has time to "**see**" before things continue. |
| **Whitespace** | The ending is a hard stop + hold, not a fade to black. The last frame is clear, certain, and decisive. |
| **Restraint** | The whole piece has only one "120% exquisite" moment; the other 80% is pitch-perfect. **Showing off everywhere is a cheap signal.** |
| **Hand feel** | Curves (not straight lines), irregularity (not setInterval mechanical rhythm), a sense of breath. |
| **Respect** | Show the tweak process; show the bug being fixed — **don't hide the work, don't sell "magic."** AI is a collaborator, not a magician. |

### §0.4 Self-check · The Audience's First Reaction

After finishing an animation, **what is the audience's first reaction?** That's the only metric you should optimize.

| Audience reaction | Grade | Diagnosis |
|---|---|---|
| "Looks pretty smooth" | good | Passable but characterless — you're making PowerPoint |
| "This animation is really clean" | good+ | Technique is right, but no awe |
| "This thing really looks like it **floats up off the desktop**" | great | You hit physical weight |
| "This doesn't look like AI made it" | great+ | You crossed Anthropic's threshold |
| "I want to **screenshot this** and post it" | great++ | You got the audience to share it spontaneously |

**The difference between great and good is not technical correctness — it's taste.** Technical correctness + good taste = great. Technical correctness + empty taste = good. Technical errors = not even on the field.

### §0.5 The Relationship Between Identity and Rules

The technical rules in §1-§8 below are **execution tactics** for this identity in concrete situations — not a standalone rule list.

- Hit a situation no rule covers → return to §0, judge by **identity**, don't guess
- Two rules conflict → return to §0, judge by **taste standards** which one wins
- Want to break a rule → first answer: "does doing this fit one of §0.3's beauty dimensions?" If yes, break it; if no, don't.

Good. Read on.

---

## Overview · Animation Is Physics in Three Layers

The cheap feeling of most AI-generated animation comes from one root cause: **they behave like "numbers" instead of "objects."** Real-world objects have mass, inertia, elasticity, and overshoot. The "high-end" feeling of Anthropic's three films comes from giving digital elements **a set of physical-world motion rules**.

This rule set has 3 layers:

1. **Narrative rhythm layer**: the time allocation of Slow-Fast-Boom-Stop
2. **Motion curve layer**: Expo Out / Overshoot / Spring — refuse linear
3. **Expressive language layer**: showing process, mouse arcs, logo morph closure

---

## 1. Narrative Rhythm · The Slow-Fast-Boom-Stop 5-Stage Structure

All three Anthropic films follow this structure without exception:

| Stage | Share | Rhythm | Function |
|---|---|---|---|
| **S1 Trigger** | ~15% | Slow | Give humans reaction time, establish reality |
| **S2 Generate** | ~15% | Medium | The visual wow moment appears |
| **S3 Process** | ~40% | Fast | Show controllability / density / detail |
| **S4 Boom** | ~20% | Boom | Pull camera back / 3D pop-out / multi-panel surge |
| **S5 Land** | ~10% | Still | Brand logo + hard stop |

**Concrete time mapping** (15-second animation example):
S1 Trigger 2s · S2 Generate 2s · S3 Process 6s · S4 Boom 3s · S5 Land 2s

**Things you may not do**:
- Even rhythm (information density constant per second) — viewer fatigue
- Sustained high density — no peak, no memory point
- Fade-out ending (fade to transparent) — should be a **hard stop**

**Self-check**: sketch 5 thumbnails on paper, each representing the climax of a stage. If the 5 sketches don't differ much, the rhythm isn't there.

---

## 2. Easing Philosophy · Refuse Linear, Embrace Physics

Every motion in the three Anthropic films uses Bezier curves with a "damped" feel. The default cubic easeOut (`1-(1-t)³`) is **not sharp enough** — its takeoff isn't fast enough, its stop isn't firm enough.

### Three core easings (already built into animations.jsx)

```js
// 1. Expo Out · fast launch, slow brake (most common, default main easing)
// CSS equivalent: cubic-bezier(0.16, 1, 0.3, 1)
Easing.expoOut(t) // = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)

// 2. Overshoot · springy toggle / button pop
// CSS equivalent: cubic-bezier(0.34, 1.56, 0.64, 1)
Easing.overshoot(t)

// 3. Spring physics · geometry settling, natural landing
Easing.spring(t)
```

### Use mapping

| Scenario | Which easing |
|---|---|
| Card rise-in / panel entrance / Terminal fade / focus overlay | **`expoOut`** (main easing, most common) |
| Toggle switch / button pop / emphasized interaction | `overshoot` |
| Preview geometry settling / physical landing / UI shake-bounce | `spring` |
| Continuous motion (like mouse-trail interpolation) | `easeInOut` (preserve symmetry) |

### Counter-intuitive insight

Most product trailers' animations are **too fast and too hard**. `linear` makes digital elements feel like machines, `easeOut` is the baseline, and `expoOut` is the technical root of "high-end feel" — it gives digital elements **a sense of physical-world weight**.

---

## 3. Motion Language · 8 Common Principles

### 3.1 Don't use pure black or pure white as base color

None of Anthropic's three films uses `#FFFFFF` or `#000000` as the main base color. **Tinted neutrals** (warm or cool) carry a sense of "paper / canvas / desktop" materiality, which weakens the machine feel.

**Specific color values** are determined by the §1.a core asset protocol (extracted from a brand spec) or by the "design direction advisor" (the 20 philosophies' base-color schemes). This reference doesn't supply specific color values — those are **brand decisions**, not motion rules.

### 3.2 Easing is never linear

See §2.

### 3.3 Slow-Fast-Boom-Stop narrative

See §1.

### 3.4 Show "process," not "magical results"

- Claude Design shows tweak parameters and slider drags (not a one-click perfect result)
- Claude Code shows code errors + AI fixes (not a one-shot success)
- Claude for Word shows the Redline red-strike / green-add editing process (not a final draft directly)

**Common subtext**: the product is a **collaborator, pair engineer, senior editor** — not a one-click magician. This precisely targets professional users' concerns about "controllability" and "authenticity."

**Anti-AI-slop**: AI by default makes "magic one-click success" animations (one-click generate -> perfect result), the lowest common denominator. **Doing the opposite** — showing process, showing tweaks, showing bugs and fixes — is the source of brand recognizability.

### 3.5 Hand-drawn mouse trail (arc + Perlin Noise)

Real human mouse motion isn't a straight line — it's "accelerate-from-start -> arc -> decelerate-to-correct -> click." A direct linear-interpolated mouse path **triggers subconscious rejection**.

```js
// Quadratic Bezier interpolation (start -> control point -> end)
function bezierQuadratic(p0, p1, p2, t) {
  const x = (1-t)*(1-t)*p0[0] + 2*(1-t)*t*p1[0] + t*t*p2[0];
  const y = (1-t)*(1-t)*p0[1] + 2*(1-t)*t*p1[1] + t*t*p2[1];
  return [x, y];
}

// Path: start -> off-center midpoint -> end (creates an arc)
const path = [[100, 100], [targetX - 200, targetY + 80], [targetX, targetY]];

// Layer in tiny Perlin noise (±2px) for "hand jitter"
const jitterX = (simpleNoise(t * 10) - 0.5) * 4;
const jitterY = (simpleNoise(t * 10 + 100) - 0.5) * 4;
```

### 3.6 Logo "Morph Closure"

In all three Anthropic films, the logo entrance is **not a simple fade-in** — it **morphs out of the previous visual element**.

**Common pattern**: in the last 1-2 seconds, do Morph / Rotate / Converge so the entire narrative "collapses" onto the brand mark.

**Low-cost implementation** (without true morph):
Make the previous element "collapse" into a color block (scale -> 0.1, translate toward center), then have the color block "expand" into the wordmark. Use a 150ms fast transition + motion blur (`filter: blur(6px)` -> `0`).

```js
<Sprite start={13} end={14}>
  {/* Collapse: previous element scale 0.1, opacity held, filter blur grows */}
  const scale = interpolate(t, [0, 0.5], [1, 0.1], Easing.expoOut);
  const blur = interpolate(t, [0, 0.5], [0, 6]);
</Sprite>
<Sprite start={13.5} end={15}>
  {/* Expand: logo from color-block center scale 0.1 -> 1, blur 6 -> 0 */}
  const scale = interpolate(t, [0, 0.6], [0.1, 1], Easing.overshoot);
  const blur = interpolate(t, [0, 0.6], [6, 0]);
</Sprite>
```

### 3.7 Serif + sans-serif dual typography

- **Brand / voice-over**: serif (carries "academic / publication / taste")
- **UI / code / data**: sans-serif + monospace

**A single typeface is wrong.** Serif gives "taste"; sans-serif gives "function."

Specific font choices come from the brand spec (the brand-spec.md Display / Body / Mono trio) or the 20 philosophies of the design direction advisor. This reference does not name specific fonts — that's a **brand decision**.

### 3.8 Focus shift = background dim + foreground sharpen + Flash cue

A focus shift is **more than** lowering opacity. The full recipe:

```js
// Filter combo on non-focused elements
tile.style.filter = `
  brightness(${1 - 0.5 * focusIntensity})
  saturate(${1 - 0.3 * focusIntensity})
  blur(${focusIntensity * 4}px)        // <- key: blur is what truly "recedes"
`;
tile.style.opacity = 0.4 + 0.6 * (1 - focusIntensity);

// After focus completes, do a 150ms Flash highlight at the focus point to guide gaze back
focusOverlay.animate([
  { background: 'rgba(255,255,255,0.3)' },
  { background: 'rgba(255,255,255,0)' }
], { duration: 150, easing: 'ease-out' });
```

**Why blur is mandatory**: with only opacity + brightness, the unfocused elements remain "sharp" — visually they don't actually "recede into the background." blur(4-8px) makes the unfocused layer drop one depth-of-field step.

---

## 4. Concrete motion techniques (copy-paste-ready snippets)

### 4.1 FLIP / Shared Element Transition

A button "expands" into an input — **not** the button disappearing and a new panel appearing. The core is **the same DOM element** transitioning between two states, not two elements cross-fading.

```jsx
// Using Framer Motion layoutId
<motion.div layoutId="design-button">Design</motion.div>
// After click, same layoutId
<motion.div layoutId="design-button">
  <input placeholder="Describe your design..." />
</motion.div>
```

Native implementation reference: https://aerotwist.com/blog/flip-your-animations/

### 4.2 "Breathing" expansion (width then height)

A panel doesn't expand by pulling width and height **at the same time** — instead:
- First 40% of the time: only stretch width (keep height small)
- Last 60% of the time: hold width, push height open

This mimics a physical "open first, then fill" feeling.

```js
const widthT = interpolate(t, [0, 0.4], [0, 1], Easing.expoOut);
const heightT = interpolate(t, [0.3, 1], [0, 1], Easing.expoOut);
style.width = `${widthT * targetW}px`;
style.height = `${heightT * targetH}px`;
```

### 4.3 Staggered fade-up (30ms stagger)

Table rows, card columns, and list items enter with **each item delayed 30ms**, with `translateY` going from 10px back to 0.

```js
rows.forEach((row, i) => {
  const localT = Math.max(0, t - i * 0.03);  // 30ms stagger
  row.style.opacity = interpolate(localT, [0, 0.3], [0, 1], Easing.expoOut);
  row.style.transform = `translateY(${
    interpolate(localT, [0, 0.3], [10, 0], Easing.expoOut)
  }px)`;
});
```

### 4.4 Non-linear breathing · Hover for 0.5s before key results

The machine executes fast and continuously, but **before a key result, hover for 0.5 seconds** so the audience's brain has reaction time.

```jsx
// Typical scene: AI finishes generating -> 0.5s hover -> result appears
<Sprite start={8} end={8.5}>
  {/* 0.5s pause - nothing moves; let viewers sit on the loading state */}
  <LoadingState />
</Sprite>
<Sprite start={8.5} end={10}>
  <ResultAppear />
</Sprite>
```

**Counter-example**: AI finishes generating and seamlessly cuts to the result — the audience has no reaction time, information is lost.

### 4.5 Chunk Reveal · Mimic token streaming

When AI is "generating" text, **don't use `setInterval` to spit out one char at a time** (looks like old movie subtitles); use a **chunk reveal** — emit 2-5 characters at a time at irregular intervals to mimic real token-stream output.

```js
// Split by chunk, not by character
const chunks = text.split(/(\s+|,\s*|\.\s*|;\s*)/);  // by word + punctuation
let i = 0;
function reveal() {
  if (i >= chunks.length) return;
  element.textContent += chunks[i++];
  const delay = 40 + Math.random() * 80;  // irregular 40-120ms
  setTimeout(reveal, delay);
}
reveal();
```

### 4.6 Anticipation -> Action -> Follow-through

Three of Disney's 12 principles. Anthropic uses them very explicitly:

- **Anticipation**: a small reverse motion before the main action (button shrinks slightly before popping out)
- **Action**: the main motion itself
- **Follow-through**: a residual motion after (a slight bounce after the card lands)

```js
// Full three-phase card entrance
const anticip = interpolate(t, [0, 0.2], [1, 0.95], Easing.easeIn);     // anticipation
const action  = interpolate(t, [0.2, 0.7], [0.95, 1.05], Easing.expoOut); // action
const settle  = interpolate(t, [0.7, 1], [1.05, 1], Easing.spring);       // follow-through
// Final scale = product of the three or applied piecewise
```

**Counter-example**: animations with only Action and no Anticipation + Follow-through look like "PowerPoint animations."

### 4.7 3D Perspective + translateZ layering

For a "tilted 3D + floating cards" vibe, give the container perspective and individual elements different translateZ values:

```css
.stage-wrap {
  perspective: 2400px;
  perspective-origin: 50% 30%;  /* slight overhead viewpoint */
}
.card-grid {
  transform-style: preserve-3d;
  transform: rotateX(8deg) rotateY(-4deg);  /* the golden ratio */
}
.card:nth-child(3n) { transform: translateZ(30px); }
.card:nth-child(5n) { transform: translateZ(-20px); }
.card:nth-child(7n) { transform: translateZ(60px); }
```

**Why rotateX 8° / rotateY -4° is the golden ratio**:
- Greater than 10° -> elements distort too much, look like they're "falling over"
- Less than 5° -> looks like "shearing," not "perspective"
- The asymmetric 8° x -4° ratio mimics "the camera looking down from the upper-left of the desktop" — a natural angle

### 4.8 Diagonal pan · Move XY simultaneously

Camera motion isn't pure up-down or pure left-right — it **moves XY together** to simulate a diagonal pan:

```js
const panX = Math.sin(flowT * 0.22) * 40;
const panY = Math.sin(flowT * 0.35) * 30;
stage.style.transform = `
  translate(-50%, -50%)
  rotateX(8deg) rotateY(-4deg)
  translate3d(${panX}px, ${panY}px, 0)
`;
```

**Key**: X and Y use different frequencies (0.22 vs 0.35) to avoid making the Lissajous loop too regular.

---

## 5. Scene Recipes (Three Narrative Templates)

The three videos in the reference material correspond to three product personalities. **Pick the one that fits your product best — don't blend them.**

### Recipe A · Apple Keynote dramatic style (Claude Design type)

**Fits**: major version launch, hero animation, visual-wow priority
**Rhythm**: Slow-Fast-Boom-Stop with a strong arc
**Easing**: `expoOut` throughout + a touch of `overshoot`
**SFX density**: high (~0.4/s), SFX pitch tuned to the BGM key
**BGM**: IDM / minimal-tech electronic — calm and precise
**Closing**: rapid camera pull-back -> drop -> logo morph -> single ethereal note -> hard stop

### Recipe B · One-take tool style (Claude Code type)

**Fits**: developer tools, productivity apps, flow scenes
**Rhythm**: continuous, steady flow with no obvious peaks
**Easing**: `spring` physics + `expoOut`
**SFX density**: **0** (relies entirely on BGM to drive the editing rhythm)
**BGM**: lo-fi hip-hop / boom-bap, 85-90 BPM
**Core technique**: land key UI actions on the BGM kick/snare transients — "**the music's groove is the interaction sound**"

### Recipe C · Office productivity narrative style (Claude for Word type)

**Fits**: enterprise software, document/spreadsheet/calendar apps, professional priority
**Rhythm**: multi-scene hard cuts + dolly in/out
**Easing**: `overshoot` (toggles) + `expoOut` (panels)
**SFX density**: medium (~0.3/s), mostly UI clicks
**BGM**: jazzy instrumental, minor key, 90-95 BPM
**Core highlight**: one scene must contain "the highlight of the whole film" — a 3D pop-out / a lift off the picture plane

---

## 6. Counter-Examples · This Is AI Slop

| Anti-pattern | Why it's wrong | Right way |
|---|---|---|
| `transition: all 0.3s ease` | `ease` is a cousin of linear, all elements move at the same speed | use `expoOut` + per-element stagger |
| All entrances are `opacity 0->1` | no sense of motion direction | pair with `translateY 10->0` + Anticipation |
| Fade-in logo | no narrative closure | Morph / Converge / collapse-and-expand |
| Mouse moves in a straight line | subconscious machine feel | Bezier arc + Perlin noise |
| One-character-at-a-time typing (setInterval) | looks like old movie subtitles | Chunk Reveal with random intervals |
| No hover before key result | viewer has no reaction time | 0.5s hover before the result |
| Focus shift only changes opacity | unfocused elements still sharp | opacity + brightness + **blur** |
| Pure black / pure white background | cyber feel / glare fatigue | tinted neutrals (use the brand spec) |
| All animations same speed | no rhythm | Slow-Fast-Boom-Stop |
| Fade-out ending | no decisiveness | hard stop (hold the last frame) |

---

## 7. Self-Check Checklist (60 Seconds Before Animation Delivery)

- [ ] Is the narrative structure Slow-Fast-Boom-Stop, not even rhythm?
- [ ] Is the default easing `expoOut`, not `easeOut` or `linear`?
- [ ] Do toggles / button pops use `overshoot`?
- [ ] Do cards / lists enter with a 30ms stagger?
- [ ] Is there a 0.5s hover before key results?
- [ ] Is typing done with Chunk Reveal, not setInterval per character?
- [ ] Does focus shift include blur (not just opacity)?
- [ ] Is the logo a morph closure, not a fade-in?
- [ ] Is the base color something other than pure black / pure white (tinted)?
- [ ] Does the type system have a serif / sans-serif hierarchy?
- [ ] Is the ending a hard stop, not a fade-out?
- [ ] (If there's a mouse) is the mouse path an arc, not a straight line?
- [ ] Does the SFX density match the product personality (see recipes A/B/C)?
- [ ] Do BGM and SFX have a 6-8dB loudness gap? (See `audio-design-rules.md`)

---

## 8. Relationship to Other References

| Reference | Position | Relationship |
|---|---|---|
| `animation-pitfalls.md` | Technical pitfalls (16 items) | "**Don't do this**" · the inverse of this file |
| `animations.md` | Stage/Sprite engine usage | The basics of **how to write** animations |
| `audio-design-rules.md` | Dual-track audio rules | The rules for **adding audio** to animation |
| `sfx-library.md` | 37-SFX inventory | The SFX **asset library** |
| `apple-gallery-showcase.md` | Apple gallery showcase style | A focused study on a specific motion style |
| **This file** | Positive motion design grammar | "**This is what you should do**" |

**Order of consultation**:
1. First read SKILL.md workflow Step 3's four positioning questions (which determines narrative role and visual temperature)
2. After the direction is set, read this file to lock in **motion language** (recipe A/B/C)
3. While coding, refer to `animations.md` and `animation-pitfalls.md`
4. When exporting the video, follow `audio-design-rules.md` + `sfx-library.md`

---

## Appendix · Sources for This File

- Anthropic official animation deconstruction: `Reference Animations/BEST-PRACTICES.md` in Hua's project directory
- Anthropic audio deconstruction: `AUDIO-BEST-PRACTICES.md` in the same directory
- 3 reference videos: `ref-{1,2,3}.mp4` + the matching `gemini-ref-*.md` / `audio-ref-*.md`
- **Strict filtering**: this reference does not include any specific brand color values, font names, or product names. Color/font decisions go through the §1.a core asset protocol or the 20 design philosophies.
