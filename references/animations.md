# Animations: timeline animation engine

Read this when building animation / motion design HTML. Principles, usage, and common patterns.

## Core pattern: Stage + Sprite

Our animation system (`assets/animations.jsx`) provides a timeline-driven engine:

- **`<Stage>`**: container for the entire animation. Auto-provides auto-scale (fit viewport) + scrubber + play/pause/loop controls.
- **`<Sprite start end>`**: time segment. A Sprite only renders during the window from `start` to `end`. Inside, it can read its own local progress `t` (0→1) via the `useSprite()` hook.
- **`useTime()`**: reads the current global time (in seconds).
- **`Easing.easeInOut` / `Easing.easeOut` / ...**: easing functions.
- **`interpolate(t, from, to, easing?)`**: interpolates based on `t`.

This pattern is inspired by Remotion / After Effects, but lightweight and zero-dependency.

## Getting started

```html
<script type="text/babel" src="animations.jsx"></script>
<script type="text/babel">
  const { Stage, Sprite, useTime, useSprite, Easing, interpolate } = window.Animations;

  function Title() {
    const { t } = useSprite();  // local progress 0→1
    const opacity = interpolate(t, [0, 1], [0, 1], Easing.easeOut);
    const y = interpolate(t, [0, 1], [40, 0], Easing.easeOut);
    return (
      <h1 style={{ 
        opacity, 
        transform: `translateY(${y}px)`,
        fontSize: 120,
        fontWeight: 900,
      }}>
        Hello.
      </h1>
    );
  }

  function Scene() {
    return (
      <Stage duration={10}>  {/* 10-second animation */}
        <Sprite start={0} end={3}>
          <Title />
        </Sprite>
        <Sprite start={2} end={5}>
          <SubTitle />
        </Sprite>
        {/* ... */}
      </Stage>
    );
  }

  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<Scene />);
</script>
```

## Common animation patterns

### 1. Fade In / Fade Out

```jsx
function FadeIn({ children }) {
  const { t } = useSprite();
  const opacity = interpolate(t, [0, 0.3], [0, 1], Easing.easeOut);
  return <div style={{ opacity }}>{children}</div>;
}
```

**Note the range**: `[0, 0.3]` means the fade-in completes in the first 30% of the sprite's time, then opacity stays at 1 for the rest.

### 2. Slide In

```jsx
function SlideIn({ children, from = 'left' }) {
  const { t } = useSprite();
  const progress = interpolate(t, [0, 0.4], [0, 1], Easing.easeOut);
  const offset = (1 - progress) * 100;
  const directions = {
    left: `translateX(-${offset}px)`,
    right: `translateX(${offset}px)`,
    top: `translateY(-${offset}px)`,
    bottom: `translateY(${offset}px)`,
  };
  return (
    <div style={{
      transform: directions[from],
      opacity: progress,
    }}>
      {children}
    </div>
  );
}
```

### 3. Character-by-character typewriter

```jsx
function Typewriter({ text }) {
  const { t } = useSprite();
  const charCount = Math.floor(text.length * Math.min(t * 2, 1));
  return <span>{text.slice(0, charCount)}</span>;
}
```

### 4. Number counter

```jsx
function CountUp({ from = 0, to = 100, duration = 0.6 }) {
  const { t } = useSprite();
  const progress = interpolate(t, [0, duration], [0, 1], Easing.easeOut);
  const value = Math.floor(from + (to - from) * progress);
  return <span>{value.toLocaleString()}</span>;
}
```

### 5. Phased explainer (typical instructional animation)

```jsx
function Scene() {
  return (
    <Stage duration={20}>
      {/* Phase 1: present the problem */}
      <Sprite start={0} end={4}>
        <Problem />
      </Sprite>

      {/* Phase 2: present the approach */}
      <Sprite start={4} end={10}>
        <Approach />
      </Sprite>

      {/* Phase 3: present the result */}
      <Sprite start={10} end={16}>
        <Result />
      </Sprite>

      {/* Caption shown the whole time */}
      <Sprite start={0} end={20}>
        <Caption />
      </Sprite>
    </Stage>
  );
}
```

## Easing functions

Preset easing curves:

| Easing | Character | Use for |
|--------|------|------|
| `linear` | constant speed | scrolling captions, continuous motion |
| `easeIn` | slow → fast | exits / disappearing |
| `easeOut` | fast → slow | entrances / appearing |
| `easeInOut` | slow → fast → slow | position changes |
| **`expoOut`** ⭐ | **exponential ease-out** | **Anthropic-grade primary easing** (sense of physical weight) |
| **`overshoot`** ⭐ | **elastic bounce-back** | **toggle / button pop / emphasized interaction** |
| `spring` | spring physics | interaction feedback, geometry settling |
| `anticipation` | reverse first, then forward | emphasis on action |

**Default primary easing is `expoOut`** (not `easeOut`) — see `animation-best-practices.md` §2.
Entrances use `expoOut`, exits use `easeIn`, toggles use `overshoot` — the foundational rules of Anthropic-grade animation.

## Pacing and duration guide

### Micro-interactions (0.1–0.3s)
- Button hover
- Card expand
- Tooltip appear

### UI transitions (0.3–0.8s)
- Page change
- Modal appearance
- List item insertion

### Narrative animations (2–10s per beat)
- One phase of a concept explainer
- A data chart reveal
- A scene change

### A single narrative beat should never exceed 10 seconds
Human attention is limited. Use 10 seconds to say one thing, then move on.

## Order of thinking when designing animation

### 1. Start with content/story, then animation

**Wrong**: decide you want a fancy animation first, then cram content into it.
**Right**: figure out what message you want to convey, then use animation to serve that message.

Animation is a **signal**, not a **decoration**. A fade-in says "this matters, look here" — if everything fades in, the signal is gone.

### 2. Write the timeline as scenes

```
0:00 - 0:03   Problem appears (fade in)
0:03 - 0:06   Problem zooms / expands (zoom + pan)
0:06 - 0:09   Solution appears (slide in from right)
0:09 - 0:12   Solution explained (typewriter)
0:12 - 0:15   Result demo (counter up + chart reveal)
0:15 - 0:18   One-line conclusion (static, hold for 3 seconds)
0:18 - 0:20   CTA or fade out
```

Write the timeline first, then the components.

### 3. Get assets ready up front

Have the images / icons / fonts the animation needs ready **before** you start. Don't go hunting for assets halfway through — it breaks rhythm.

## Common issues

**Animation stutters**
→ Mostly layout thrashing. Use `transform` and `opacity`. Don't animate `top`/`left`/`width`/`height`/`margin`. The browser GPU-accelerates `transform`.

**Animation too fast — can't read it**
→ Reading a single character takes 100–150ms; a word takes 300–500ms. If you're telling a story with text, give each line at least 3 seconds.

**Animation too slow — viewers get bored**
→ Visual change should be dense. Static frames longer than 5 seconds feel dead.

**Multiple animations interfere with each other**
→ Use CSS `will-change: transform` to tell the browser an element will animate, reducing reflow.

**Recording as video**
→ Use the skill's built-in toolchain (one command, three formats). See `video-export.md`:
- `scripts/render-video.js` — HTML → 25fps MP4 (Playwright + ffmpeg)
- `scripts/convert-formats.sh` — 25fps MP4 → 60fps MP4 + optimized GIF
- Want more precise frame rendering? Make `render(t)` a pure function — see `animation-pitfalls.md`, item 5

## Working with video tools

This skill produces **HTML animations** (running in the browser). If the final output is meant to be video footage:

- **Short animation / concept demo**: build it as HTML animation here → screen-record it.
- **Long-form video / narrative**: this skill focuses on HTML animation; for long videos use an AI video generation skill or professional video software.
- **Motion graphics**: a professional tool like After Effects / Motion Canvas is better suited.

## On Popmotion and similar libraries

If you genuinely need physics-based animation (springs, decay, keyframes with precise timing) and our engine can't do it, you can fall back to Popmotion:

```html
<script src="https://unpkg.com/popmotion@11.0.5/dist/popmotion.min.js"></script>
```

But **try our engine first**. It's enough 90% of the time.
