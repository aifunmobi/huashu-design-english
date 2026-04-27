# Content Guidelines: Anti-AI-Slop, Content Rules, Scale Standards

The traps AI design falls into most easily. This is a "what not to do" list — more important than "what to do," because AI slop is the default. If you don't actively avoid it, it happens.

## The Complete AI Slop Blacklist

### Visual traps

**❌ Aggressive gradient backgrounds**
- Purple → pink → blue full-screen gradients (the signature smell of AI-generated webpages)
- Rainbow gradients in any direction
- Mesh gradients filling the background
- ✅ If you must use a gradient: subtle, monochrome, deliberately placed (e.g., button hover)

**❌ Rounded cards + left-border accent color**
```css
/* The signature look of AI-generated cards */
.card {
  border-radius: 12px;
  border-left: 4px solid #3b82f6;
  padding: 16px;
}
```
This card style is everywhere in AI-generated dashboards. Want emphasis? Use a more designed approach: background-color contrast, weight/size contrast, plain dividers, or just don't use cards at all.

**❌ Emoji decoration**
Don't put emoji in UI unless emoji are part of the brand (e.g., Notion, Slack). **Especially don't**:
- 🚀 ⚡️ ✨ 🎯 💡 in front of headings
- ✅ in feature lists
- → inside CTA buttons (a standalone arrow is fine; an emoji arrow isn't)

If you don't have an icon, use a real icon library (Lucide / Heroicons / Phosphor) or a placeholder.

**❌ Drawing imagery in SVG**
Don't try to draw people, scenes, devices, objects, or abstract art in SVG. AI-drawn SVG imagery is instantly recognizable as AI, childish, and cheap. **A gray rectangle labeled "illustration placeholder 1200×800" beats a clumsy SVG hero illustration by 100x.**

The only valid uses for SVG:
- Real icons (16×16 to 32×32 range)
- Geometric shapes as decorative elements
- Data viz charts

**❌ Excessive iconography**
Not every heading / feature / section needs an icon. Overusing icons makes the interface look like a toy. Less is more.

**❌ "Data slop"**
Fabricated stats used as decoration:
- "10,000+ happy customers" (you don't actually know if that's true)
- "99.9% uptime" (don't write it without real data)
- "Metric cards" assembled from icon + number + label
- Mock tables decorated with flashy fake data

If you don't have real data, leave a placeholder or ask the user.

**❌ "Quote slop"**
Fabricated user testimonials and famous quotes used as page filler. Leave a placeholder and ask the user for real quotes.

### Typography traps

**❌ Avoid these overused fonts**:
- Inter (the AI-generated webpage default)
- Roboto
- Arial / Helvetica
- Pure system font stacks
- Fraunces (AI discovered it and overused it)
- Space Grotesk (AI's recent favorite)

**✅ Use a distinctive display + body pairing**. Direction ideas:
- Serif display + sans-serif body (editorial feel)
- Mono display + sans body (technical feel)
- Heavy display + light body (contrast)
- Variable font for hero weight animations

Font sources:
- Underused gems on Google Fonts (Instrument Serif, Cormorant, Bricolage Grotesque, JetBrains Mono)
- Open-source font sites (Fraunces' siblings, Adobe Fonts)
- Don't invent font names out of thin air

### Color traps

**❌ Inventing colors from scratch**
Don't design an entire unfamiliar color system from zero. It usually ends up disharmonious.

**✅ Strategy**:
1. Brand color exists → use the brand color, fill missing tokens with oklch interpolation
2. No brand color but a reference exists → eyedropper colors from screenshots of the reference product
3. Completely from zero → pick a known color system (Radix Colors / Tailwind's default palette / Anthropic brand). Don't tune your own.

**Defining colors in oklch** is the modern approach:
```css
:root {
  --primary: oklch(0.65 0.18 25);      /* warm terracotta */
  --primary-light: oklch(0.85 0.08 25); /* same hue, lighter */
  --primary-dark: oklch(0.45 0.20 25);  /* same hue, darker */
}
```
oklch keeps hue stable when you adjust lightness — way better than hsl.

**❌ Casually inverting colors for dark mode**
Dark mode isn't simple color inversion. Good dark mode requires re-tuning saturation, contrast, and accent colors. If you're not going to do it properly, don't do it.

### Layout traps

**❌ Bento grid overload**
Every AI-generated landing page wants to do bento. Unless your information structure genuinely fits bento, use another layout.

**❌ Big hero + 3-column features + testimonials + CTA**
This landing-page template has been done to death. If you want to innovate, actually innovate.

**❌ Card grids where every card looks identical**
Asymmetric, varied-size cards, some with images and some text-only, some spanning columns — that's what real designers ship.

## Content Guidelines

### 1. Don't add filler content

Every element must earn its place. Empty space is a composition problem, solved with **composition** (contrast, rhythm, whitespace) — **not** by stuffing in content.

**How to spot filler**:
- If you remove this content, does the design get worse? If "no," remove it.
- What real problem does this element solve? If the answer is "make the page feel less empty," delete it.
- Is this stat/quote/feature backed by real data? If not, don't make it up.

"One thousand no's for every yes."

### 2. Ask before adding material

You think one more paragraph / page / section would be better? Ask the user first — don't unilaterally add it.

Why:
- The user knows their audience better than you do
- Adding content has a cost; the user may not want it
- Unilateral additions violate the "junior designer reporting to a senior" relationship

### 3. Create a system up front

After exploring the design context, **state the system you intend to use out loud** and get user confirmation:

```markdown
My design system:
- Color: #1A1A1A primary + #F0EEE6 background + #D97757 accent (from your brand)
- Typography: Instrument Serif for display + Geist Sans for body
- Rhythm: section titles use full-bleed colored backgrounds + white text; regular sections use white backgrounds
- Imagery: hero uses a full-bleed photo, feature sections use placeholders pending your supply
- Maximum 2 background colors to avoid clutter

Confirm this direction and I'll start.
```

Get the user's sign-off before proceeding. This check-in prevents "halfway through and the direction is wrong."

## Scale Standards

### Slides (1920×1080)

- Body min **24px**, ideal 28-36px
- Headings 60-120px
- Section titles 80-160px
- Hero headlines can use 180-240px display sizes
- Never use <24px text on slides

### Print documents

- Body min **10pt** (≈13.3px), ideal 11-12pt
- Headings 18-36pt
- Captions 8-9pt

### Web and mobile

- Body min **14px** (use 16px to be friendly to older readers)
- Mobile body **16px** (avoids iOS auto-zoom)
- Hit target (clickable element) min **44×44px**
- Line height 1.5-1.7 (1.7-1.8 for CJK)

### Contrast

- Body vs background **at least 4.5:1** (WCAG AA)
- Large text vs background **at least 3:1**
- Use Chrome DevTools' accessibility tool to verify

## CSS Power Tools

**Modern CSS features** are a designer's best friend — use them boldly:

### Typography

```css
/* Wraps headings naturally — no lonely orphan word on the last line */
h1, h2, h3 { text-wrap: balance; }

/* Body wrap — avoids widows and orphans */
p { text-wrap: pretty; }

/* CJK typography power tools: punctuation squeeze, line-start/end control */
p { 
  text-spacing-trim: space-all;
  hanging-punctuation: first;
}
```

### Layout

```css
/* CSS Grid + named areas = ultra-readable */
.layout {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  grid-template-columns: 240px 1fr;
  grid-template-rows: auto 1fr auto;
}

/* Subgrid aligns card content */
.card { display: grid; grid-template-rows: subgrid; }
```

### Visual effects

```css
/* Designed scrollbars */
* { scrollbar-width: thin; scrollbar-color: #666 transparent; }

/* Glassmorphism (use sparingly) */
.glass {
  backdrop-filter: blur(20px) saturate(150%);
  background: color-mix(in oklch, white 70%, transparent);
}

/* View transitions API for buttery page transitions */
@view-transition { navigation: auto; }
```

### Interaction

```css
/* :has() makes conditional styling effortless */
.card:has(img) { padding-top: 0; } /* cards with images: no top padding */

/* container queries make components truly responsive */
@container (min-width: 500px) { ... }

/* the new color-mix function */
.button:hover {
  background: color-mix(in oklch, var(--primary) 85%, black);
}
```

## Decision Quick Reference (when in doubt)

- Want to add a gradient? → probably don't
- Want to add an emoji? → don't
- Want to add a rounded card with a left-border accent? → don't, use another approach
- Want to draw a hero illustration in SVG? → don't, use a placeholder
- Want to add a decorative quote? → ask the user for a real one first
- Want to add a row of icon features? → ask whether icons are needed; probably not
- Reaching for Inter? → swap in something more distinctive
- Reaching for purple gradients? → use a palette that's actually grounded

**When you feel "adding this would make it look better" — that's usually the smell of AI slop.** Make the simplest version first; only add when the user asks.
