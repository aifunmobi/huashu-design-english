# Design Philosophy Showcases — sample asset index

> 8 scenarios × 3 styles = 24 prebuilt design samples
> Used during Phase 3 when recommending design directions, to directly show "this is what this style looks like in practice"

## Style notes

| Code | School | Style name | Visual character |
|------|--------|-----------|------------------|
| **Pentagram** | Information architecture | Pentagram / Michael Bierut | Restrained black-and-white, Swiss grid, strong type hierarchy, #E63946 red accent |
| **Build** | Minimalism | Build Studio | Luxury-grade whitespace (70%+), subtle weights (200–600), #D4A574 warm gold, refined |
| **Takram** | Eastern-philosophy | Takram | Soft tech feel, natural colors (beige / gray / green), rounded corners, charts as art |

## Scenario quick-reference

### Content design scenarios

| # | Scenario | Spec | Pentagram | Build | Takram |
|---|----------|------|-----------|-------|--------|
| 1 | WeChat cover | 1200×510 | `cover/cover-pentagram` | `cover/cover-build` | `cover/cover-takram` |
| 2 | PPT data slide | 1920×1080 | `ppt/ppt-pentagram` | `ppt/ppt-build` | `ppt/ppt-takram` |
| 3 | Vertical infographic | 1080×1920 | `infographic/infographic-pentagram` | `infographic/infographic-build` | `infographic/infographic-takram` |

### Website design scenarios

| # | Scenario | Spec | Pentagram | Build | Takram |
|---|----------|------|-----------|-------|--------|
| 4 | Personal homepage | 1440×900 | `website-homepage/homepage-pentagram` | `website-homepage/homepage-build` | `website-homepage/homepage-takram` |
| 5 | AI directory site | 1440×900 | `website-ai-nav/ainav-pentagram` | `website-ai-nav/ainav-build` | `website-ai-nav/ainav-takram` |
| 6 | AI writing tool | 1440×900 | `website-ai-writing/aiwriting-pentagram` | `website-ai-writing/aiwriting-build` | `website-ai-writing/aiwriting-takram` |
| 7 | SaaS landing page | 1440×900 | `website-saas/saas-pentagram` | `website-saas/saas-build` | `website-saas/saas-takram` |
| 8 | Developer documentation | 1440×900 | `website-devdocs/devdocs-pentagram` | `website-devdocs/devdocs-build` | `website-devdocs/devdocs-takram` |

> Each entry has both an `.html` file (source) and a `.png` file (screenshot).

## How to use

### Referenced during Phase 3 recommendations
After recommending a design direction, you can show the prebuilt screenshot for the matching scenario:
```
"This is what the Pentagram style looks like for a WeChat cover → [show cover/cover-pentagram.png]"
"And here's a Takram-style PPT data slide → [show ppt/ppt-takram.png]"
```

### Scenario-matching priority
1. The user's needs map exactly to a scenario → directly show that scenario.
2. No exact match but a similar type → show the closest scenario (e.g. "product website" → show the SaaS landing page).
3. No reasonable match at all → skip the prebuilt sample, go straight to live generation in Phase 3.5.

### Side-by-side comparison
The 3 styles for the same scenario work well displayed side-by-side, so the user can compare visually:
- "Here's the same WeChat cover, executed in 3 different styles"
- Order: Pentagram (rational, restrained) → Build (luxurious minimal) → Takram (soft, warm)

## Content details

### WeChat cover (cover/)
- Content: Claude Code Agent workflow — 8 parallel agents architecture
- Pentagram: giant red "8" + Swiss grid lines + data bars
- Build: ultra-thin "Agent" floating in 70% whitespace + warm-gold thin lines
- Takram: 8-node radial flow diagram as artwork + beige base

### PPT data slide (ppt/)
- Content: GLM-4.7 open-source model coding-capability breakthrough (AIME 95.7 / SWE-bench 73.8% / τ²-Bench 87.4)
- Pentagram: 260px "95.7" anchor + red / gray / light-gray comparison bars
- Build: three groups of 120px ultra-thin numbers floating + warm-gold gradient comparison bars
- Takram: SVG radar chart + three-color overlay + rounded data cards

### Vertical infographic (infographic/)
- Content: AI memory system CLAUDE.md optimized from 93KB to 22KB
- Pentagram: huge "93→22" numbers + numbered blocks + CSS data bars
- Build: extreme whitespace + soft-shadow cards + warm-gold connector lines
- Takram: SVG ring chart + organic curve flow diagram + frosted-glass cards

### Personal homepage (website-homepage/)
- Content: indie developer Alex Chen's portfolio homepage
- Pentagram: 112px display name + Swiss grid columns + editorial numerals
- Build: glassmorphism nav + floating stat cards + ultra-thin weights
- Takram: paper texture + small round avatar + hairline dividers + asymmetric layout

### AI directory site (website-ai-nav/)
- Content: AI Compass — directory of 500+ AI tools
- Pentagram: square-corner search box + numbered tool list + uppercase category labels
- Build: rounded search box + refined white tool cards + pill labels
- Takram: organic offset card layout + soft category labels + chart-style connectors

### AI writing tool (website-ai-writing/)
- Content: Inkwell — AI writing assistant
- Pentagram: 86px display title + wireframe editor mockup + grid feature columns
- Build: floating editor card + warm-gold CTA + luxurious writing experience
- Takram: poetic serif title + organic editor + flow diagram

### SaaS landing page (website-saas/)
- Content: Meridian — business intelligence analytics platform
- Pentagram: black/white split columns + structured dashboard + 140px "3x" anchor
- Build: floating dashboard cards + SVG area chart + warm-gold gradient
- Takram: rounded bar chart + flow nodes + soft earth tones

### Developer documentation (website-devdocs/)
- Content: Nexus API — unified AI model gateway
- Pentagram: left sidebar nav + square-corner code blocks + red string highlights
- Build: centered floating code card + soft shadow + warm-gold icons
- Takram: beige code block + flow-diagram connectors + dashed-line feature cards

## File statistics

- HTML source files: 24
- PNG screenshots: 24
- Total assets: 48 files

---

**Version**: v1.0
**Created**: 2026-02-13
**Used in**: design-philosophy skill, Phase 3 recommendation step
