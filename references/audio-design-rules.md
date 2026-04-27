# Audio Design Rules · huashu-design

> Audio recipes for every animation demo. Use alongside `sfx-library.md` (the asset manifest).
> Battle-tested: huashu-design release hero v1-v9 iterations · deep Gemini teardowns of the three official Anthropic films · 8000+ A/B comparisons

---

## Core Principle · The Two-Track Audio Rule (iron law)

Animation audio **must be designed in two independent layers** — never just one:

| Layer | Role | Time scale | Relationship to visuals | Frequency band |
|---|---|---|---|---|
| **SFX (beat layer)** | Marks every visual beat | 0.2-2s, short and snappy | **Tight sync** (frame-aligned) | **High freq 800Hz+** |
| **BGM (atmospheric bed)** | Emotional bed, sound field | Continuous 20-60s | Loose sync (section-level) | **Mid/low freq <4kHz** |

**An animation with BGM only is crippled** — the audience subconsciously senses "the picture is moving but nothing is responding sonically." That's the root of the cheap feeling.

---

## The Gold Standard · Golden Ratios

These numbers are **hard engineering parameters** measured from the three official Anthropic films plus our own v9 final cut. Use them straight:

### Volume
- **BGM volume**: `0.40-0.50` (relative to full scale 1.0)
- **SFX volume**: `1.00`
- **Loudness gap**: BGM is **-6 to -8 dB** below SFX peak (it's the gap that makes SFX cut through, not raw SFX loudness)
- **amix parameter**: `normalize=0` (never use normalize=1 — it flattens the dynamic range)

### Frequency Isolation (P1 hard optimization)
Anthropic's secret isn't "loud SFX" — it's **frequency stratification**:

```bash
[bgm_raw]lowpass=f=4000[bgm]      # BGM constrained to mid/low freqs <4kHz
[sfx_raw]highpass=f=800[sfx]      # SFX pushed up to mid/high freqs 800Hz+
[bgm][sfx]amix=inputs=2:duration=first:normalize=0[a]
```

Why: human ears are most sensitive to the 2-5kHz range (the "presence band"). If SFX live there and BGM covers the full spectrum, **SFX get masked by BGM's high-frequency content**. Highpass pushes SFX up, lowpass pulls BGM down — they each occupy their own slice of the spectrum, and SFX clarity jumps a level.

### Fade
- BGM in: `afade=in:st=0:d=0.3` (0.3s, avoids hard cuts)
- BGM out: `afade=out:st=N-1.5:d=1.5` (1.5s long tail, gives a sense of closure)
- SFX have built-in envelopes — no extra fade needed

---

## SFX Cue Design Rules

### Density (SFX count per 10 seconds)
The three Anthropic films cluster into three density tiers:

| Film | SFX per 10s | Product personality | Scenario |
|---|---|---|---|
| Artifacts (ref-1) | **~9 / 10s** | Feature-dense, high-info | Complex tool demo |
| Code Desktop (ref-2) | **0** | Pure ambience, meditative | Dev-tool focus state |
| Word (ref-3) | **~4 / 10s** | Balanced, office cadence | Productivity tool |

**Heuristics**:
- Calm/focused product personality → low SFX density (0-3 / 10s), BGM-led
- Lively/info-rich product personality → high SFX density (6-9 / 10s), SFX-driven cadence
- **Don't fill every visual beat** — restraint outclasses density. **Cutting 30-50% of cues makes the remainder more dramatic.**

### Cue Selection Priority
Not every visual beat deserves an SFX. Pick by this priority:

**P0 mandatory** (omitting feels wrong):
- Typing (terminal/input)
- Click/select (the user-decision moment)
- Focus shift (visual protagonist transfer)
- Logo reveal (brand close)

**P1 recommended**:
- Element enter/exit (modal / card)
- Completion / success feedback
- AI generation start/end
- Major transitions (scene changes)

**P2 optional** (overuse gets messy):
- hover / focus-in
- Progress ticks
- Decorative ambient

### Timestamp Alignment Precision
- **Same-frame alignment** (0ms error): click / focus shift / Logo lock-in
- **Lead by 1-2 frames** (-33ms): fast whooshes (cue the audience's anticipation)
- **Trail by 1-2 frames** (+33ms): object landing / impact (matches real physics)

---

## BGM Selection Decision Tree

The huashu-design skill ships with 6 BGM tracks (`assets/bgm-*.mp3`):

```
What's the animation's personality?
├─ Product launch / tech demo → bgm-tech.mp3 (minimal synth + piano)
├─ Tutorial / tool walkthrough → bgm-tutorial.mp3 (warm, instructional)
├─ Educational / explanatory → bgm-educational.mp3 (curious, thoughtful)
├─ Marketing / brand promo → bgm-ad.mp3 (upbeat, promotional)
└─ Need a variant of the same vibe → bgm-*-alt.mp3 (alternate version of each)
```

### When to Skip BGM (worth considering)
See Anthropic Code Desktop (ref-2): **0 SFX + pure Lo-fi BGM** can also feel premium.

**When to go BGM-less**:
- Animation duration <10s (BGM can't establish itself)
- Product personality is "focused / meditative"
- Scene already has ambient sound or voiceover
- SFX density is very high (avoid auditory overload)

---

## Scene Recipes (drop-in)

### Recipe A · Product Launch Hero (huashu-design v9 spec)
```
Duration: 25s
BGM: bgm-tech.mp3 · 45% · band <4kHz
SFX density: ~6 / 10s

Cues:
  Terminal typing → type × 4 (0.6s spacing)
  Enter           → enter
  Card converge   → card × 4 (0.2s stagger)
  Select          → click
  Ripple          → whoosh
  4 focus shifts  → focus × 4
  Logo            → thud (1.5s)

Volume: BGM 0.45 / SFX 1.0 · amix normalize=0
```

### Recipe B · Tool Feature Demo (à la Anthropic Code Desktop)
```
Duration: 30-45s
BGM: bgm-tutorial.mp3 · 50%
SFX density: 0-2 / 10s (very sparse)

Strategy: let BGM + voiceover narration drive; SFX only on **decisive moments** (file save / command completion)
```

### Recipe C · AI Generation Demo
```
Duration: 15-20s
BGM: bgm-tech.mp3 or none
SFX density: ~8 / 10s (high)

Cues:
  User input → type + enter
  AI starts processing → magic/ai-process (1.2s loop)
  Generation done → feedback/complete-done
  Result reveal → magic/sparkle

Pro tip: ai-process can loop 2-3 times to span the whole generation phase
```

### Recipe D · Pure Ambient Long Take (à la Artifacts)
```
Duration: 10-15s
BGM: none
SFX: 3-5 carefully designed cues only

Strategy: every SFX is the protagonist — no "everything blurs together" BGM problem.
Best for: single-product slow-mo, close-up product shots
```

---

## ffmpeg Composition Templates

### Template 1 · Single SFX over Video
```bash
ffmpeg -y -i video.mp4 -itsoffset 2.5 -i sfx.mp3 \
  -filter_complex "[0:a][1:a]amix=inputs=2:normalize=0[a]" \
  -map 0:v -map "[a]" output.mp4
```

### Template 2 · Multi-SFX Timeline Composition (cue-aligned)
```bash
ffmpeg -y \
  -i sfx-type.mp3 -i sfx-enter.mp3 -i sfx-click.mp3 -i sfx-thud.mp3 \
  -filter_complex "\
[0:a]adelay=1100|1100[a0];\
[1:a]adelay=3200|3200[a1];\
[2:a]adelay=7000|7000[a2];\
[3:a]adelay=21800|21800[a3];\
[a0][a1][a2][a3]amix=inputs=4:duration=longest:normalize=0[mixed]" \
  -map "[mixed]" -t 25 sfx-track.mp3
```
**Key parameters**:
- `adelay=N|N`: first value is left-channel delay (ms), second is right — write both to keep stereo aligned
- `normalize=0`: preserves dynamic range — critical!
- `-t 25`: truncate to specified duration

### Template 3 · Video + SFX track + BGM (with frequency isolation)
```bash
ffmpeg -y -i video.mp4 -i sfx-track.mp3 -i bgm.mp3 \
  -filter_complex "\
[2:a]atrim=0:25,afade=in:st=0:d=0.3,afade=out:st=23.5:d=1.5,\
     lowpass=f=4000,volume=0.45[bgm];\
[1:a]highpass=f=800,volume=1.0[sfx];\
[bgm][sfx]amix=inputs=2:duration=first:normalize=0[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k final.mp4
```

---

## Failure Modes Quick Reference

| Symptom | Root cause | Fix |
|---|---|---|
| SFX inaudible | BGM's high-frequency content masks them | Add `lowpass=f=4000` on BGM + `highpass=f=800` on SFX |
| SFX painfully loud | SFX absolute volume too high | Drop SFX to 0.7 and BGM to 0.3 — preserve the gap |
| BGM and SFX rhythms clash | Wrong BGM (one with strong beats) | Switch to ambient / minimal synth BGM |
| BGM cuts off abruptly at the end | No fade-out applied | `afade=out:st=N-1.5:d=1.5` |
| SFX overlap into mush | Too many cues + each SFX too long | Keep SFX under 0.5s, cue spacing ≥ 0.2s |
| WeChat OA mp4 is silent | WeChat OA sometimes mutes auto-play | Don't worry — viewers get sound on tap; gif has no sound by definition |

---

## Visual Coupling (advanced)

### SFX Timbre Should Match Visual Style
- Warm beige / paper feel → use **wooden / soft** SFX (Morse, paper snap, soft click)
- Cold tech / dark futurism → use **metallic / digital** SFX (beep, pulse, glitch)
- Hand-drawn / playful → use **cartoon / exaggerated** SFX (boing, pop, zap)

Our current `apple-gallery-showcase.md` warm-beige base → pairs with `keyboard/type.mp3` (mechanical) + `container/card-snap.mp3` (soft) + `impact/logo-reveal-v2.mp3` (cinematic bass)

### SFX Can Drive the Visual Cadence
Pro move: **design the SFX timeline first, then tweak the visual animation to align to the SFX** (not the other way around).
Each SFX cue is a "clock tick" — visuals adapting to SFX rhythm feel rock-solid. The reverse — SFX chasing visuals — usually leaves a ±1-frame mismatch that feels off.

---

## Quality Checklist (pre-release self-check)

- [ ] Loudness gap: SFX peak − BGM peak = -6 to -8 dB?
- [ ] Frequency: BGM lowpass 4kHz + SFX highpass 800Hz?
- [ ] amix normalize=0 (dynamic range preserved)?
- [ ] BGM fade-in 0.3s + fade-out 1.5s?
- [ ] SFX count appropriate (density picked for scene personality)?
- [ ] Each SFX same-frame aligned to its visual beat (within ±1 frame)?
- [ ] Logo reveal SFX long enough (1.5s recommended)?
- [ ] Mute the BGM and listen: do the SFX alone have rhythm?
- [ ] Mute the SFX and listen: does the BGM alone have emotional arc?

Each layer should stand on its own. If it only sounds good when the two are stacked, you haven't done it right.

---

## References

- SFX asset manifest: `sfx-library.md`
- Visual style reference: `apple-gallery-showcase.md`
- Deep audio analysis of the three Anthropic films: `/Users/alchain/Documents/writing/01-public-account-writing/projects/2026.04-huashu-design-release/reference-animations/AUDIO-BEST-PRACTICES.md`
- huashu-design v9 case study: `/Users/alchain/Documents/writing/01-public-account-writing/projects/2026.04-huashu-design-release/images/hero-animation-v9-final.mp4`
