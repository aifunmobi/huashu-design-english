# Verification: output verification process

Some design-agent native environments (e.g. Claude.ai Artifacts) have a built-in `fork_verifier_agent` that spawns a sub-agent to screenshot-check via iframe. Most agent environments (Claude Code / Codex / Cursor / Trae / etc.) don't have that built in — but doing it manually with Playwright covers the same verification scenarios.

## Verification checklist

After every HTML output, run through this checklist:

### 1. Browser render check (mandatory)

Most basic: **does the HTML even open?** On macOS:

```bash
open -a "Google Chrome" "/path/to/your/design.html"
```

Or use Playwright screenshots (next section).

### 2. Console error check

The most common HTML-file problem is a JS error causing a white screen. Run a Playwright pass:

```bash
python ~/.claude/skills/claude-design/scripts/verify.py path/to/design.html
```

This script:
1. Opens the HTML in headless chromium
2. Saves a screenshot to the project directory
3. Captures console errors
4. Reports status

See `scripts/verify.py` for details.

### 3. Multi-viewport check

If the design is responsive, capture multiple viewports:

```bash
python verify.py design.html --viewports 1920x1080,1440x900,768x1024,375x667
```

### 4. Interaction check

Tweaks, animations, button toggles — static screenshots can't see those. **Best to have the user click through it themselves**, or record video with Playwright:

```python
page.video.record('interaction.mp4')
```

### 5. Slide-by-slide check

For deck-style HTML, screenshot every slide:

```bash
python verify.py deck.html --slides 10  # screenshot the first 10
```

It generates `deck-slide-01.png`, `deck-slide-02.png`, ... so you can quickly browse them.

## Playwright setup

First-time setup:

```bash
# If not yet installed
npm install -g playwright
npx playwright install chromium

# Or the Python version
pip install playwright
playwright install chromium
```

If the user already has Playwright installed globally, just use it.

## Screenshot best practices

### Full-page capture

```python
page.screenshot(path='full.png', full_page=True)
```

### Viewport capture

```python
page.screenshot(path='viewport.png')  # default — visible region only
```

### Specific element

```python
element = page.query_selector('.hero-section')
element.screenshot(path='hero.png')
```

### High-DPI capture

```python
page = browser.new_page(device_scale_factor=2)  # retina
```

### Wait for animations to settle, then screenshot

```python
page.wait_for_timeout(2000)  # wait 2 seconds for animation to settle
page.screenshot(...)
```

## Sending screenshots to the user

### Open the local screenshot directly

```bash
open screenshot.png
```

The user views it in their own Preview / Figma / VSCode / browser.

### Upload to an image host and share the link

If you need to show it to a remote collaborator (e.g. via Slack / Lark / WeChat), have the user use their own image-host tool or MCP to upload:

```bash
python ~/Documents/writing/tools/upload_image.py screenshot.png
```

It returns a permanent ImgBB link you can paste anywhere.

## When verification fails

### White screen

There's definitely a console error. Check first:

1. The `integrity` hash on the React+Babel script tag (see `react-setup.md`)
2. Whether `const styles = {...}` collides with an existing name
3. Whether cross-file components were exported to `window`
4. JSX syntax errors (babel.min.js doesn't surface them — switch to the unminified babel.js)

### Animation stutters

- Record a clip in Chrome DevTools Performance tab
- Look for layout thrashing (frequent reflow)
- Prefer `transform` and `opacity` for motion (GPU-accelerated)

### Wrong fonts

- Check the `@font-face` URL is reachable
- Check the fallback font
- Slow CJK font loading: show the fallback first, then swap once loaded

### Layout broken

- Check that `box-sizing: border-box` is applied globally
- Check the `* margin: 0; padding: 0` reset
- Open Chrome DevTools and turn on gridlines to see the actual layout

## Verification = the designer's second pair of eyes

**Always do a personal pass.** When AI writes the code, common gotchas appear:

- Looks right but the interaction has a bug
- Static screenshot looks fine but it breaks on scroll
- Looks great wide, breaks narrow
- Forgot to test dark mode
- After Tweaks toggles, some components don't respond

**One minute of verification at the end can save an hour of rework.**

## Common verification script commands

```bash
# Basic: open + screenshot + capture errors
python verify.py design.html

# Multiple viewports
python verify.py design.html --viewports 1920x1080,375x667

# Multiple slides
python verify.py deck.html --slides 10

# Output to a specific directory
python verify.py design.html --output ./screenshots/

# headless=false — open a real browser for you to look at
python verify.py design.html --show
```
