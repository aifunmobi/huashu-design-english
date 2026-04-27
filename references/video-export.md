# Video Export: HTML Animation → MP4/GIF

After an HTML animation is finished, users often ask "can I export this as video?" This guide covers the full pipeline.

## When to Export

**Right time**:
- Animation runs end-to-end and visuals have been verified (Playwright snapshots confirm the right state at each timestamp)
- The user has watched it in the browser at least once and signaled "looks good"
- **Don't** export while animation bugs are still pending — fixing them after the export is more expensive

**Trigger phrases the user might say**:
- "Can you export this as video?"
- "Convert to MP4"
- "Make it a GIF"
- "60fps"

## Output Specs

By default, deliver three formats so the user can pick:

| Format | Spec | Use case | Typical size (30s) |
|---|---|---|---|
| MP4 25fps | 1920×1080 · H.264 · CRF 18 | WeChat OA embeds, Channels, YouTube | 1-2 MB |
| MP4 60fps | 1920×1080 · minterpolate frame interp · H.264 · CRF 18 | High-frame-rate showcases, Bilibili, portfolios | 1.5-3 MB |
| GIF | 960×540 · 15fps · palette-optimized | Twitter/X, README, Slack previews | 2-4 MB |

## Toolchain

Two scripts in `scripts/`:

### 1. `render-video.js` — HTML → MP4

Records a 25fps base MP4. Depends on globally installed playwright.

```bash
NODE_PATH=$(npm root -g) node /path/to/claude-design/scripts/render-video.js <html-file>
```

Optional flags:
- `--duration=30` animation length (seconds)
- `--width=1920 --height=1080` resolution
- `--trim=2.2` seconds to trim from the start (drops reload + font-loading time)
- `--fontwait=1.5` font-load wait time (seconds); raise it when many fonts are used

Output: same directory as the HTML, same filename `.mp4`.

### 2. `add-music.sh` — MP4 + BGM → MP4

Mixes background music into a silent MP4. Pick a built-in BGM by mood, or supply your own audio. Auto-fits duration with fade in/out.

```bash
bash add-music.sh <input.mp4> [--mood=<name>] [--music=<path>] [--out=<path>]
```

**Built-in BGM library** (in `assets/bgm-<mood>.mp3`):

| `--mood=` | Style | Best for |
|-----------|------|---------|
| `tech` (default) | Apple-Silicon / Apple-keynote feel — minimal synth + piano | Product launches, AI tools, skill promos |
| `ad` | Upbeat modern electronic, with build + drop | Social media ads, product teasers, promos |
| `educational` | Warm and bright, light guitar / e-piano, inviting | Explainer videos, course intros, tutorials trailers |
| `educational-alt` | Same vibe, alternate take | Same as above |
| `tutorial` | Lo-fi ambient, almost imperceptible | Software demos, coding tutorials, long demos |
| `tutorial-alt` | Alternate take | Same as above |

**Behavior**:
- Music is trimmed to the video's length
- 0.3s fade-in + 1s fade-out (avoids hard cuts)
- Video stream is `-c:v copy` (no re-encode); audio is AAC 192k
- `--music=<path>` takes precedence over `--mood`; you can supply any external audio
- An invalid mood name lists all available options — never fails silently

**Standard pipeline** (animation export trio + music):
```bash
node render-video.js animation.html                        # screen record
bash convert-formats.sh animation.mp4                      # derive 60fps + GIF
bash add-music.sh animation-60fps.mp4                      # add default tech BGM
# or per-scenario:
bash add-music.sh tutorial-demo.mp4 --mood=tutorial
bash add-music.sh product-promo.mp4 --mood=ad --out=promo-final.mp4
```

### 3. `convert-formats.sh` — MP4 → 60fps MP4 + GIF

Generates 60fps and GIF versions from an existing MP4.

```bash
bash /path/to/claude-design/scripts/convert-formats.sh <input.mp4> [gif_width] [--minterpolate]
```

Outputs (next to the input):
- `<name>-60fps.mp4` — defaults to frame duplication via `fps=60` (broad compatibility); add `--minterpolate` to enable high-quality interpolation
- `<name>.gif` — palette-optimized GIF (default 960 wide, configurable)

**Choosing a 60fps mode**:

| Mode | Command | Compatibility | Use case |
|---|---|---|---|
| Frame duplication (default) | `convert-formats.sh in.mp4` | Works in QuickTime / Safari / Chrome / VLC | General delivery, upload platforms, social media |
| minterpolate interpolation | `convert-formats.sh in.mp4 --minterpolate` | macOS QuickTime / Safari may refuse to open | Bilibili and other platforms that need real interpolation. **Always test the target player locally before delivery.** |

Why is the default now frame duplication? minterpolate's H.264 elementary stream output has a known compat bug — back when minterpolate was the default we hit the "macOS QuickTime won't open" issue many times. See `animation-pitfalls.md` §14.

`gif_width` parameter:
- 960 (default) — universal for social platforms
- 1280 — sharper but larger file
- 600 — Twitter/X priority loading

## Standard Workflow (recommended)

When the user says "export to video":

```bash
cd <project-directory>

# Assume $SKILL points at this skill's root (substitute your install path)

# 1. Record the 25fps base MP4
NODE_PATH=$(npm root -g) node "$SKILL/scripts/render-video.js" my-animation.html

# 2. Derive 60fps MP4 and GIF
bash "$SKILL/scripts/convert-formats.sh" my-animation.mp4

# Output manifest:
# my-animation.mp4         (25fps · 1-2 MB)
# my-animation-60fps.mp4   (60fps · 1.5-3 MB)
# my-animation.gif         (15fps · 2-4 MB)
```

## Technical Details (troubleshooting)

### Playwright recordVideo gotchas

- Frame rate locked at 25fps — can't record 60fps directly (Chromium headless compositor cap)
- Recording starts the moment the context is created — you must `trim` the loading time off the front
- Default format is webm; ffmpeg conversion to H.264 MP4 is required for universal playback

`render-video.js` already handles all of the above.

### ffmpeg minterpolate parameters

Current config: `minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`

- `mi_mode=mci` — motion compensation interpolation
- `mc_mode=aobmc` — adaptive overlapped block motion compensation
- `me_mode=bidir` — bidirectional motion estimation
- `vsbmc=1` — variable size block motion compensation

Works well on CSS **transform animations** (translate / scale / rotate).
On **pure fades** it may produce slight ghosting — if the user dislikes it, fall back to plain frame duplication:

```bash
ffmpeg -i input.mp4 -r 60 -c:v libx264 ... output.mp4
```

### Why GIF palette generation is two-pass

GIF is limited to 256 colors. A single-pass GIF compresses the whole animation to a generic 256-color palette, which mushes delicate palettes like beige + orange.

Two-pass:
1. `palettegen=stats_mode=diff` — first scan the entire clip and generate **an optimal palette specific to this animation**
2. `paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle` — encode using that palette; rectangle diff only updates changed regions, dramatically shrinking file size

For fade transitions, `dither=bayer` is smoother than `none` but produces a larger file.

## Pre-flight Check (before exporting)

30-second self-check before export:

- [ ] HTML runs end-to-end in the browser with no console errors
- [ ] The animation's frame 0 is the full initial state (not a blank loading frame)
- [ ] The final frame is a stable closing state (not mid-cut)
- [ ] Fonts / images / emoji all render correctly (see `animation-pitfalls.md`)
- [ ] Duration parameter matches the actual animation length in the HTML
- [ ] HTML's Stage detects `window.__recording` and forces loop=false (mandatory for hand-rolled Stages; bundled in `assets/animations.jsx`)
- [ ] The closing Sprite has `fadeOut={0}` (no fade-out on the last frame)
- [ ] Includes the "Created by Huashu-Design" watermark (mandatory for animation deliverables; for third-party brand work prefix with "Unofficial · ". See SKILL.md §"Skill Promo Watermark")

## Delivery Notes

Standard delivery message format after export:

```
**Full delivery**

| File | Format | Spec | Size |
|---|---|---|---|
| foo.mp4 | MP4 | 1920×1080 · 25fps · H.264 | X MB |
| foo-60fps.mp4 | MP4 | 1920×1080 · 60fps (motion-interpolated) · H.264 | X MB |
| foo.gif | GIF | 960×540 · 15fps · palette-optimized | X MB |

**Notes**
- 60fps uses minterpolate motion estimation; works great on transform animations
- GIF uses palette optimization — a 30s animation compresses to about 3MB

Let me know if you want a different size or frame rate.
```

## Common Follow-up Requests

| User says | Response |
|---|---|
| "Too big" | MP4: bump CRF to 23-28; GIF: drop resolution to 600 or fps to 10 |
| "GIF is too blurry" | Bump `gif_width` to 1280; or suggest MP4 instead (WeChat Moments now supports it) |
| "Vertical 9:16 please" | Change the HTML source to `--width=1080 --height=1920` and re-record |
| "Add a watermark" | ffmpeg `-vf "drawtext=..."` or `overlay=` a PNG |
| "Transparent background" | MP4 doesn't support alpha — use WebM VP9 + alpha or APNG |
| "Lossless" | CRF 0 + preset veryslow (file gets ~10x larger) |
