# Design Context: build from existing context

**This is the single most important thing about this skill.**

Good hi-fi design always grows out of existing design context. **Doing hi-fi from scratch is a last resort and will produce generic work.** So at the start of every design task, ask: is there anything I can reference?

## What "Design Context" means

In priority order from highest to lowest:

### 1. The user's design system / UI kit
The user's product already has a component library, color tokens, typography spec, icon system. **Best case.**

### 2. The user's codebase
If the user gave you a code repo, real component implementations live inside. Read those component files:
- `theme.ts` / `colors.ts` / `tokens.css` / `_variables.scss`
- Specific components (Button.tsx, Card.tsx)
- Layout scaffold (App.tsx, MainLayout.tsx)
- Global stylesheets

**Read the code and copy exact values**: hex codes, spacing scale, font stack, border radius. Don't redraw from memory.

### 3. The user's shipped product
If the user has a live product but no code, use Playwright or have the user supply screenshots.

```bash
# Screenshot a public URL with Playwright
npx playwright screenshot https://example.com screenshot.png --viewport-size=1920,1080
```

This lets you see the real visual vocabulary.

### 4. Brand guidelines / logos / existing assets
Users may have: logo files, brand color specs, marketing collateral, slide templates. All of it is context.

### 5. Competitor references
If the user says "make it like XX site," ask them for a URL or screenshot. **Do not** work from your training-data fuzzy memory.

### 6. Known design systems (fallback)
If none of the above exists, use a recognized design system as a base:
- Apple HIG
- Material Design 3
- Radix Colors (palette)
- shadcn/ui (components)
- Tailwind default palette

Tell the user explicitly what you're using, so they understand it's a starting point and not a final.

## How to gather context

### Step 1: Ask the user

The required-question checklist when starting a task (from `workflow.md`):

```markdown
1. Do you have a design system / UI kit / component library? Where?
2. Are there brand guidelines, color or typography specs?
3. Can you give me screenshots or URLs of existing product?
4. Is there a codebase I can read?
```

### Step 2: When the user says "no", help them find something

Don't just give up. Try:

```markdown
Let me see if there are any leads:
- Any related design from your previous projects?
- What colors / typography does the company marketing site use?
- What style is your product logo? Can you share one?
- Any product you admire that I could use as reference?
```

### Step 3: Read every piece of context you can find

If the user gave you a codebase path, read:
1. **List the file structure first**: find files relating to style / theme / component.
2. **Read the theme / token files**: lift specific hex / px values.
3. **Read 2–3 representative components**: take in the visual vocabulary (hover state, shadow, border, padding patterns).
4. **Read the global stylesheet**: base reset, font loading.
5. **If there's a Figma link / screenshot**: look at the image, but **trust the code more.**

**Important**: **Don't** glance and then design from impression. Only when you've lifted 30+ specific values have you really absorbed the context.

### Step 4: Vocalize the system you'll use

After reviewing context, tell the user the system you plan to use:

```markdown
Based on your codebase and product screenshots, here's the design system I distilled:

**Color**
- Primary: #C27558 (from tokens.css)
- Background: #FDF9F0
- Text: #1A1A1A
- Muted: #6B6B6B

**Typography**
- Display: Instrument Serif (from global.css @font-face)
- Body: Geist Sans
- Mono: JetBrains Mono

**Spacing** (from your scale system)
- 4, 8, 12, 16, 24, 32, 48, 64

**Shadow patterns**
- `0 1px 2px rgba(0,0,0,0.04)` (subtle card)
- `0 10px 40px rgba(0,0,0,0.1)` (elevated modal)

**Border-radius**
- Small components 4px, cards 12px, buttons 8px

**Component vocabulary**
- Button: filled primary, outlined secondary, ghost tertiary, all 8px rounded
- Card: white background, subtle shadow, no border

I'll start building with this system. Confirm it looks right?
```

Wait for confirmation, then start.

## Designing from scratch (fallback when there is no context)

**Strong warning**: output quality drops noticeably in this situation. Tell the user that.

```markdown
You don't have any design context, so I can only work from generic intuition.
The output will likely be "looks okay but lacks distinctness."
Want to keep going, or should we get some reference materials first?
```

If the user insists, work through these decisions in order:

### 1. Pick an aesthetic direction
Don't deliver generic. Pick one clear direction:
- brutally minimal
- editorial / magazine
- brutalist / raw
- organic / natural
- luxury / refined
- playful / toy
- retro-futuristic
- soft / pastel

Tell the user which one you picked.

### 2. Pick a known design system as the skeleton
- Use Radix Colors for palette (https://www.radix-ui.com/colors)
- Use shadcn/ui for component vocabulary (https://ui.shadcn.com)
- Use Tailwind spacing scale (multiples of 4)

### 3. Pick distinctive font pairings

Don't use Inter/Roboto. Suggested pairings (free from Google Fonts):
- Instrument Serif + Geist Sans
- Cormorant Garamond + Inter Tight
- Bricolage Grotesque + Söhne (paid)
- Fraunces + Work Sans (note: AI has overused Fraunces)
- JetBrains Mono + Geist Sans (technical feel)

### 4. Reasoning for every key decision

Don't pick silently. Write it as a comment in the HTML:

```html
<!--
Design decisions:
- Primary color: warm terracotta (oklch 0.65 0.18 25) — fits the "editorial" direction  
- Display: Instrument Serif for humanist, literary feel
- Body: Geist Sans for cleanness contrast
- No gradients — committed to minimal, no AI slop
- Spacing: 8px base, golden ratio friendly (8/13/21/34)
-->
```

## Import strategy (when the user gave a codebase)

If the user says "import this codebase as reference":

### Small (<50 files)
Read everything. Internalize the context.

### Medium (50–500 files)
Focus on:
- `src/components/` or `components/`
- All style / token / theme files
- 2–3 representative full-page components (Home.tsx, Dashboard.tsx)

### Large (>500 files)
Have the user point you at the focus:
- "I'm building the settings page" → read existing settings-related files
- "I'm building a new feature" → read the overall shell + the closest existing reference
- Don't aim for completeness; aim for accuracy.

## Working with Figma / design files

If the user gave a Figma link:

- **Don't** expect that you can directly "convert Figma to HTML" — that requires extra tools.
- Figma links usually aren't publicly accessible.
- Have the user: export as **screenshots** and share them + tell you the specific color / spacing values.

If they only gave a Figma screenshot, tell the user:
- I can see the visuals, but I can't pick up exact values.
- Tell me the key numbers (hex, px), or export as code (Figma supports it).

## A final reminder

**The ceiling on a project's design quality is set by the quality of the context you have.**

Spending 10 minutes collecting context is more valuable than spending 1 hour drawing hi-fi from scratch.

**When there's no context, your priority is to ask the user for it — not to plow ahead.**
