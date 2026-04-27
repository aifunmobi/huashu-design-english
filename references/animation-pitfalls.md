# Animation Pitfalls: HTML Animation Bugs and Rules

The most common bugs when making animations and how to avoid them. Every rule comes from a real failure case.

Read this before writing animation — it can save you a round of iteration.

## 1. Stacked layout — `position: relative` is the default obligation

**The pitfall**: a sentence-wrap element wrapped 3 bracket-layers (`position: absolute`). Without `position: relative` on sentence-wrap, the absolute brackets used `.canvas` as their coordinate system and floated 200px below the screen.

**Rule**:
- Any container that holds `position: absolute` children **must** explicitly declare `position: relative`
- Even when no visual "offset" is needed, write `position: relative` as a coordinate-system anchor
- If you're writing `.parent { ... }` and any of its children has `.child { position: absolute }`, instinctively add `relative` to the parent

**Quick check**: for every `position: absolute` you write, count up the ancestors and confirm the closest positioned ancestor is the coordinate system you *intended*.

## 2. Character traps — don't rely on rare Unicode

**The pitfall**: tried to use `␣` (U+2423 OPEN BOX) to visualize a "space token." Neither Noto Serif SC nor Cormorant Garamond has this glyph, so it rendered as blank/tofu and the audience couldn't see anything.

**Rule**:
- **Every character that appears in your animation must exist in the font you've chosen**
- Common rare-character blacklist: `␣ ␀ ␐ ␋ ␨ ↩ ⏎ ⌘ ⌥ ⌃ ⇧ ␦ ␖ ␛`
- To represent meta-characters like "space / enter / tab," use a **CSS-constructed semantic box**:
  ```html
  <span class="space-key">Space</span>
  ```
  ```css
  .space-key {
    display: inline-flex;
    padding: 4px 14px;
    border: 1.5px solid var(--accent);
    border-radius: 4px;
    font-family: monospace;
    font-size: 0.3em;
    letter-spacing: 0.2em;
    text-transform: uppercase;
  }
  ```
- Verify emoji too: certain emoji in fonts other than Noto Emoji fall back to gray boxes; prefer `emoji` font-family or SVG

## 3. Data-driven Grid/Flex templates

**The pitfall**: code had `const N = 6` tokens, but CSS hard-coded `grid-template-columns: 80px repeat(5, 1fr)`. The 6th token had no column, and the entire matrix went out of alignment.

**Rule**:
- When count comes from a JS array (`TOKENS.length`), the CSS template should also be data-driven
- Option A: inject a CSS variable from JS
  ```js
  el.style.setProperty('--cols', N);
  ```
  ```css
  .grid { grid-template-columns: 80px repeat(var(--cols), 1fr); }
  ```
- Option B: use `grid-auto-flow: column` and let the browser auto-extend
- **Forbid the "fixed number + JS constant" combo** — CSS won't sync when N changes

## 4. Transition gap — scene changes must be continuous

**The pitfall**: between zoom1 (13-19s) and zoom2 (19.2-23s), the main sentence had already been hidden, zoom1 fade out (0.6s) + zoom2 fade in (0.6s) + stagger delay (0.2s+) = about 1 second of pure blank screen. Audience thought the animation had hung.

**Rule**:
- When switching scenes continuously, fade out and fade in should **cross-overlap**, not "previous fully gone, then next starts"
  ```js
  // Bad:
  if (t >= 19) hideZoom('zoom1');      // 19.0s out
  if (t >= 19.4) showZoom('zoom2');    // 19.4s in -> 0.4s blank in between

  // Good:
  if (t >= 18.6) hideZoom('zoom1');    // start fade out 0.4s earlier
  if (t >= 18.6) showZoom('zoom2');    // simultaneous fade in (cross-fade)
  ```
- Or use an "anchor element" (like the main sentence) as a visual link between scenes — it briefly resurfaces during the zoom switch
- Account for CSS transition duration so the next trigger doesn't fire while the previous transition is still running

## 5. Pure Render principle — animation state must be seekable

**The pitfall**: used `setTimeout` + `fireOnce(key, fn)` chains to trigger animation states. Normal playback was fine, but when doing frame-by-frame recording / seeking to arbitrary times, previously-fired setTimeouts could not "go back in time."

**Rule**:
- The `render(t)` function should ideally be a **pure function**: given t, output a unique DOM state
- If side effects are unavoidable (e.g., toggling classes), use a `fired` set with explicit reset:
  ```js
  const fired = new Set();
  function fireOnce(key, fn) { if (!fired.has(key)) { fired.add(key); fn(); } }
  function reset() { fired.clear(); /* clear all .show classes */ }
  ```
- Expose `window.__seek(t)` for Playwright / debugging:
  ```js
  window.__seek = (t) => { reset(); render(t); };
  ```
- Animation-related setTimeouts should not span >1 second, or seek-jumps will scramble the state

## 6. Measuring before fonts load = measuring wrong

**The pitfall**: on page DOMContentLoaded, called `charRect(idx)` to measure bracket positions before fonts had loaded. Each character's width was the fallback font's width, so positions were all wrong. Once fonts loaded (about 500ms later), the bracket's `left: Xpx` was still the old value — permanently offset.

**Rule**:
- Any layout code that depends on DOM measurement (`getBoundingClientRect`, `offsetWidth`) **must** be wrapped in `document.fonts.ready.then()`
  ```js
  document.fonts.ready.then(() => {
    requestAnimationFrame(() => {
      buildBrackets(...);  // fonts are ready, measurement is accurate
      tick();              // animation starts
    });
  });
  ```
- The extra `requestAnimationFrame` gives the browser one frame to commit layout
- If you use Google Fonts CDN, add `<link rel="preconnect">` to speed up the first load

## 7. Recording prep — leave handles for video export

**The pitfall**: Playwright's `recordVideo` defaults to 25fps and starts recording the moment the context is created. The first 2 seconds of page load and font load all get recorded. The delivered video has 2 seconds of blank/flash at the front.

**Rule**:
- Provide a `render-video.js` tool that handles: warmup navigate -> reload to restart animation -> wait duration -> ffmpeg trim head + convert to H.264 MP4
- The animation's **frame 0** should be the complete initial state with final layout already in place (not blank or loading)
- Want 60fps? Use ffmpeg `minterpolate` post-processing — don't expect the browser's source frame rate
- Want a GIF? Two-stage palette (`palettegen` + `paletteuse`) — for a 30s 1080p animation it can compress to 3MB

See `video-export.md` for the full script invocation.

## 8. Batch export — tmp directories must include PID to avoid concurrency collisions

**The pitfall**: ran `render-video.js` in 3 parallel processes to record 3 HTMLs. Because `TMP_DIR` was named only by `Date.now()`, when 3 processes started in the same millisecond they shared the same tmp directory. The first one to finish cleaned up the tmp; the other two hit `ENOENT` reading the directory and all crashed.

**Rule**:
- Any tmp directory that may be shared across processes must include **PID or a random suffix** in its name:
  ```js
  const TMP_DIR = path.join(DIR, '.video-tmp-' + Date.now() + '-' + process.pid);
  ```
- If you really want multi-file parallelism, use shell `&` + `wait`, not fork inside one node script
- When recording multiple HTMLs in batch, conservative practice is **serial** execution (up to 2 in parallel; 3 or more, queue them up)

## 9. Progress bars / replay buttons in the recording — Chrome elements polluting the video

**The pitfall**: animation HTML had a `.progress` bar, a `.replay` button, and a `.counter` timestamp added for human debugging. When recorded as MP4 for delivery, those elements show up at the bottom of the video — like dev tools accidentally got captured.

**Rule**:
- Separate "chrome elements" intended for humans (progress bar / replay button / footer / masthead / counter / phase labels) from the actual video content
- **Conventional class name** `.no-record`: any element with this class is auto-hidden by the recording script
- The script side (`render-video.js`) injects CSS by default to hide common chrome class names:
  ```
  .progress .counter .phases .replay .masthead .footer .no-record [data-role="chrome"]
  ```
- Inject via Playwright's `addInitScript` (takes effect before each navigate, robust across reloads)
- To see the original HTML (with chrome), pass the `--keep-chrome` flag

## 10. First few seconds of recording show duplicated animation — Warmup frame leakage

**The pitfall**: `render-video.js`'s old flow was `goto -> wait fonts 1.5s -> reload -> wait duration`. Recording started at context creation, so during warmup the animation already played some, then after reload it restarted from 0. Result: first few seconds of the video were "animation mid-play + cut + animation from 0," with strong duplication.

**Rule**:
- **Warmup and Record must use independent contexts**:
  - Warmup context (no `recordVideo` option): only loads url, waits for fonts, then closes
  - Record context (with `recordVideo`): starts in fresh state, animation records from t=0
- ffmpeg `-ss trim` can only cut a tiny bit of Playwright startup latency (~0.3s) — it **cannot** mask warmup frames; the source must be clean
- Closing the record context = the webm file gets written to disk; this is a Playwright constraint
- Reference code pattern:
  ```js
  // Phase 1: warmup (throwaway)
  const warmupCtx = await browser.newContext({ viewport });
  const warmupPage = await warmupCtx.newPage();
  await warmupPage.goto(url, { waitUntil: 'networkidle' });
  await warmupPage.waitForTimeout(1200);
  await warmupCtx.close();

  // Phase 2: record (fresh)
  const recordCtx = await browser.newContext({ viewport, recordVideo });
  const page = await recordCtx.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(DURATION * 1000);
  await page.close();
  await recordCtx.close();
  ```

## 11. Don't paint "fake chrome" inside the canvas — decorative player UI collides with real chrome

**The pitfall**: the animation uses the `Stage` component, which already provides a scrubber + timecode + pause button (counted as `.no-record` chrome and auto-hidden when exporting). I then drew a "magazine page-number-style decorative progress bar" along the bottom — `00:60 ──── CLAUDE-DESIGN / ANATOMY` — and felt great about it. **Result**: users saw two progress bars — one was the Stage controller, one was my decoration. Visually a complete collision; flagged as a bug. "Why is there another progress bar inside the video?"

**Rule**:

- Stage already provides: scrubber + timecode + pause/replay button. **Don't paint** progress indicators, current timecode, copyright bands, or chapter counters inside the canvas — they either collide with chrome or are filler slop (a violation of the "earn its place" principle).
- "Page-number feel," "magazine feel," "bottom byline bar" — these **decorative urges** are high-frequency filler that AI adds automatically. Every appearance should set off alarm bells: does it really convey irreplaceable information, or is it just filling space?
- If you firmly believe a bottom band must exist (e.g., the animation's subject is the player UI itself), it must be **narratively necessary** and **visually distinct from the Stage scrubber** (different position, different form, different tone).

**Element-attribution test** (every element painted into the canvas must answer):

| What does it belong to | Action |
|------------|------|
| Narrative content of a particular act | OK, keep it |
| Global chrome (control / debug) | Add `.no-record` class, hide on export |
| **Belongs to no act and isn't chrome** | **Delete**. It's an orphan — must be filler slop |

**Self-check (3 seconds before delivery)**: take a static screenshot and ask yourself —

- Is there anything in the frame that "looks like video player UI" (horizontal progress bar, timecode, control-button shape)?
- If so, would deleting it harm the narrative? If not, delete.
- Does the same kind of information (progress / time / signature) appear twice? Merge it into a single chrome location.

**Counter-examples**: drawing `00:42 ──── PROJECT NAME` along the bottom, drawing "CH 03 / 06" chapter counter in the bottom-right, drawing version "v0.3.1" along the edge — all are fake-chrome filler.

## 12. Leading blank in recording + recording-start offset — `__ready` x tick x lastTick triple trap

**The pitfall (A · leading blank)**: a 60-second animation exported to MP4 had 2-3 seconds of blank page at the front. `ffmpeg --trim=0.3` couldn't cut it.

**The pitfall (B · start offset, real incident 2026-04-20)**: exported a 24-second video and the user perceived "the first frame doesn't start playing until 19 seconds in." In reality the animation started recording at t=5, recorded to t=24 then looped back to t=0 and recorded another 5 seconds to end — so the last 5 seconds of the video were the animation's actual beginning.

**Root cause** (the two pitfalls share one root cause):

Playwright's `recordVideo` starts writing WebM the moment `newContext()` is called; at that point Babel/React/font loading take L seconds total (2-6s). The recording script waits for `window.__ready = true` as the anchor "the animation begins here" — and that must strictly be paired with the animation's `time = 0`. Two common mistakes:

| Mistake | Symptom |
|------|------|
| Setting `__ready` in `useEffect` or synchronous setup (before tick's first frame) | Recording script thinks the animation has begun, but the WebM is still recording a blank page -> **leading blank** |
| Initializing tick's `lastTick = performance.now()` at **script top level** | The L seconds of font loading get counted into the first frame's `dt`, `time` jumps to L immediately -> the recording is permanently L seconds behind -> **start offset** |

**Correct full starter tick template** (hand-written animations must use this skeleton):

```js
// ====== state ======
let time = 0;
let playing = false;   // ! default not playing; wait until fonts are ready before launching
let lastTick = null;   // ! sentinel - on tick's first frame, force dt=0 (don't use performance.now())
const fired = new Set();

// ====== tick ======
function tick(now) {
  if (lastTick === null) {
    lastTick = now;
    window.__ready = true;   // pair: "recording start" with "animation t=0" on the same frame
    render(0);               // render once more to ensure DOM is ready (fonts are ready by now)
    requestAnimationFrame(tick);
    return;
  }
  const dt = (now - lastTick) / 1000;   // dt only advances after the first frame
  lastTick = now;

  if (playing) {
    let t = time + dt;
    if (t >= DURATION) {
      t = window.__recording ? DURATION - 0.001 : 0;  // don't loop while recording; keep 0.001s to retain last frame
      if (!window.__recording) fired.clear();
    }
    time = t;
    render(time);
  }
  requestAnimationFrame(tick);
}

// ====== boot ======
// Don't immediately rAF at the top level - wait until fonts are loaded
document.fonts.ready.then(() => {
  render(0);                 // paint the initial frame first (fonts are ready)
  playing = true;
  requestAnimationFrame(tick);  // first tick will pair __ready + t=0
});

// ====== seek interface (used by render-video for defensive correction) ======
window.__seek = (t) => { fired.clear(); time = t; lastTick = null; render(t); };
```

**Why this template is right**:

| Element | Why it must be this way |
|------|-------------|
| `lastTick = null` + return on first frame | avoids counting the L seconds from "script load to first tick execution" into animation time |
| `playing = false` by default | even if `tick` runs while fonts are loading, `time` doesn't advance, avoiding render misalignment |
| `__ready` set on first tick frame | the recording script starts its clock at this moment, and that moment matches the animation's true t=0 |
| Launching tick inside `document.fonts.ready.then(...)` | avoids font fallback width measurement and avoids first-frame font jumps |
| `window.__seek` exists | lets `render-video.js` actively correct — a second line of defense |

**Corresponding defenses on the recording-script side**:
1. `addInitScript` injects `window.__recording = true` (before page goto)
2. `waitForFunction(() => window.__ready === true)`, recording the offset at this moment for ffmpeg trim
3. **Additionally**: after `__ready`, actively `page.evaluate(() => window.__seek && window.__seek(0))` to force any HTML time drift back to zero — second line of defense, deals with HTML that doesn't strictly follow the starter template

**Verification method**: after exporting MP4
```bash
ffmpeg -i video.mp4 -ss 0 -vframes 1 frame-0.png
ffmpeg -i video.mp4 -ss $DURATION-0.1 -vframes 1 frame-end.png
```
The first frame must be the animation's t=0 initial state (not mid-animation, not black); the last frame must be the animation's terminal state (not some moment of a second loop).

**Reference implementation**: the Stage component in `assets/animations.jsx` and `scripts/render-video.js` both implement this protocol. Hand-written HTML must follow the starter tick template — every line is defending against a specific bug.

## 13. Disable loop while recording — the `window.__recording` signal

**The pitfall**: the animation Stage defaults to `loop=true` (convenient for previewing in the browser). `render-video.js` waits an extra 300ms buffer after recording duration seconds before stopping; those 300ms let the Stage enter the next loop. When ffmpeg `-t DURATION` cuts out the segment, the last 0.5-1s falls into the next loop — the video's ending suddenly returns to the first frame (Scene 1), and viewers think the video has a bug.

**Root cause**: there's no "I'm recording" handshake between the recording script and the HTML. The HTML doesn't know it's being recorded and continues looping as in a browser-interaction scenario.

**Rule**:

1. **Recording script**: in `addInitScript`, inject `window.__recording = true` (before page goto):
   ```js
   await recordCtx.addInitScript(() => { window.__recording = true; });
   ```

2. **Stage component**: detect this signal and force loop=false:
   ```js
   const effectiveLoop = (typeof window !== 'undefined' && window.__recording) ? false : loop;
   // ...
   if (next >= duration) return effectiveLoop ? 0 : duration - 0.001;
   //                                                       ^ keep 0.001 to prevent end-Sprite end=duration from being killed
   ```

3. **fadeOut on the closing Sprite**: in recording mode, set `fadeOut={0}`, otherwise the video's tail fades to transparent/dark — users expect to stop on a clear last frame, not a fade-out. For hand-written HTML, recommend setting `fadeOut={0}` on the closing Sprite.

**Reference implementation**: the Stage in `assets/animations.jsx` and `scripts/render-video.js` both have the handshake built in. Hand-written Stages must implement `__recording` detection — otherwise this pitfall is guaranteed.

**Verification**: after exporting MP4 run `ffmpeg -ss 19.8 -i video.mp4 -frames:v 1 end.png`, and check whether the final 0.2s is still the expected last frame, with no sudden cut to another scene.

## 14. 60fps videos default to frame duplication — minterpolate compatibility is poor

**The pitfall**: `convert-formats.sh` used `minterpolate=fps=60:mi_mode=mci...` to generate a 60fps MP4. On macOS QuickTime / some versions of Safari it wouldn't open (black or refused outright). VLC / Chrome could open it.

**Root cause**: minterpolate's H.264 elementary stream contains certain SEI / SPS fields that some players parse incorrectly.

**Rule**:

- Default 60fps uses a simple `fps=60` filter (frame duplication) for broad compatibility (QuickTime/Safari/Chrome/VLC all open it)
- For high-quality interpolation use the `--minterpolate` flag explicitly — but **must be locally tested** against the target player before delivery
- The value of the 60fps tag is **algorithmic recognition by upload platforms** (Bilibili / YouTube prioritize 60fps-tagged streams). For CSS animation, the perceived smoothness improvement is marginal
- Add `-profile:v high -level 4.0` to improve H.264 universal compatibility

**`convert-formats.sh` now defaults to compatibility mode**. If you need high-quality interpolation, add the `--minterpolate` flag:
```bash
bash convert-formats.sh input.mp4 --minterpolate
```

## 15. The `file://` + external `.jsx` CORS trap — single-file delivery must inline the engine

**The pitfall**: animation HTML used `<script type="text/babel" src="animations.jsx"></script>` to load the engine externally. Double-clicked locally (`file://` protocol) -> Babel Standalone goes through XHR to fetch `.jsx` -> Chrome reports `Cross origin requests are only supported for protocol schemes: http, https, chrome, chrome-extension...` -> entire page goes black. It doesn't fire `pageerror`, only a console error, so it's easy to misdiagnose as "animation didn't fire."

Spinning up an HTTP server doesn't necessarily save you either — if the local machine has a global proxy, even `localhost` may go through the proxy and return 502 / connection failure.

**Rule**:

- **Single-file delivery (HTML that's usable on double-click)** -> `animations.jsx` must be **inlined** into a `<script type="text/babel">...</script>` tag; do not use `src="animations.jsx"`
- **Multi-file project (running an HTTP server demo)** -> external loading is fine, but include the explicit command at delivery: `python3 -m http.server 8000`
- Decision criterion: are you delivering "an HTML file" or "a project directory with a server"? The former needs inlining
- The Stage component / animations.jsx is often 200+ lines — pasting it into the HTML `<script>` block is fully acceptable; don't worry about size

**Minimum verification**: double-click your generated HTML — **don't** open it through any server. If the Stage shows the animation's first frame normally, it's passed.

## 16. Cross-scene inverted-color context — don't hard-code colors on in-canvas elements

**The pitfall**: while making a multi-scene animation, in-canvas elements like `ChapterLabel` / `SceneNumber` / `Watermark` that **appear across scenes** had `color: '#1A1A1A'` (dark text) hard-coded in the component. The first 4 scenes were on light backgrounds and looked fine; on the 5th scene's black background, "05" and the watermark disappeared outright — no error, no triggered check, key information invisible.

**Rule**:

- **In-canvas elements reused across multiple scenes** (chapter label / scene number / timecode / watermark / copyright bar) **must not hard-code color values**
- Use one of three approaches:
  1. **`currentColor` inheritance**: the element only writes `color: currentColor`, the parent scene container sets `color: <computed value>`
  2. **invert prop**: the component accepts `<ChapterLabel invert />` for manual light/dark switching
  3. **Auto-compute based on background**: `color: contrast-color(var(--scene-bg))` (CSS 4 new API, or a JS judgement)
- Before delivery, use Playwright to capture a representative frame of **each scene** and visually scan whether "cross-scene elements" are all visible

The insidious thing about this pitfall is that **there's no bug alarm**. Only human eyes or OCR can catch it.

## Quick self-check (5 seconds before starting)

- [ ] Does every `position: absolute`'s parent have `position: relative`?
- [ ] Do all special characters in the animation (`␣` `⌘` `emoji`) exist in the font?
- [ ] Does the Grid/Flex template's count match the JS data's length?
- [ ] Do scene transitions cross-fade with no >0.3s pure blank?
- [ ] Are DOM-measurement code paths wrapped in `document.fonts.ready.then()`?
- [ ] Is `render(t)` pure, or is there an explicit reset mechanism?
- [ ] Is frame 0 the complete initial state, not a blank?
- [ ] Is there no "fake chrome" decoration in the canvas (progress bar / timecode / bottom byline colliding with the Stage scrubber)?
- [ ] Does the animation tick set `window.__ready = true` synchronously on the first frame? (animations.jsx has this built in; hand-written HTML must add it)
- [ ] Does the Stage detect `window.__recording` and force loop=false? (Hand-written HTML must add this)
- [ ] Is the closing Sprite's `fadeOut` set to 0 (so the video's end stops on a clear frame)?
- [ ] Does the 60fps MP4 default to frame-duplication mode (compatibility), with `--minterpolate` only added for high-quality interpolation?
- [ ] Do you check, after export, that frame 0 + the end frame are the animation's initial / final state?
- [ ] If the animation involves a specific brand (Stripe / Anthropic / Lovart / ...): have you completed the "brand asset protocol" (SKILL.md §1.a five-step)? Did you write a `brand-spec.md`?
- [ ] For single-file delivery HTML: is `animations.jsx` inlined, not `src="..."`? (External `.jsx` under `file://` causes a CORS black screen)
- [ ] Do cross-scene elements (chapter label / watermark / scene number) avoid hard-coded colors? Are they visible against every scene's base color?
