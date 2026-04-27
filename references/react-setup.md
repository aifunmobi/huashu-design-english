# React + Babel Project Conventions

Technical rules you must follow when prototyping with HTML + React + Babel. Break them and things blow up.

## Pinned Script Tags (use exactly these versions)

Put these three script tags in your HTML's `<head>`, with **pinned versions + integrity hashes**:

```html
<script src="https://unpkg.com/react@18.3.1/umd/react.development.js" integrity="sha384-hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L" crossorigin="anonymous"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js" integrity="sha384-u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm" crossorigin="anonymous"></script>
<script src="https://unpkg.com/@babel/standalone@7.29.0/babel.min.js" integrity="sha384-m08KidiNqLdpJqLq95G/LEi8Qvjl/xUYll3QILypMoQ65QorJ9Lvtp2RXYGBFj1y" crossorigin="anonymous"></script>
```

**Don't** use unpinned versions like `react@18` or `react@latest` — you'll hit version drift / cache issues.

**Don't** drop `integrity` — it's your line of defense if a CDN is hijacked or tampered with.

## File Layout

```
project-name/
├── index.html               # main HTML
├── components.jsx           # component file (loaded via type="text/babel")
├── data.js                  # data file
└── styles.css               # extra CSS (optional)
```

Loading order in HTML:

```html
<!-- React + Babel first -->
<script src="https://unpkg.com/react@18.3.1/..."></script>
<script src="https://unpkg.com/react-dom@18.3.1/..."></script>
<script src="https://unpkg.com/@babel/standalone@7.29.0/..."></script>

<!-- Then your component files -->
<script type="text/babel" src="components.jsx"></script>
<script type="text/babel" src="pages.jsx"></script>

<!-- Finally the main entry -->
<script type="text/babel">
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(<App />);
</script>
```

**Don't** use `type="module"` — it conflicts with Babel.

## Three Inviolable Rules

### Rule 1: `styles` objects must use unique names

**Wrong** (guaranteed to break with multiple components):
```jsx
// components.jsx
const styles = { button: {...}, card: {...} };

// pages.jsx  ← same name, gets overwritten!
const styles = { container: {...}, header: {...} };
```

**Right**: every component file's styles uses a unique prefix.

```jsx
// terminal.jsx
const terminalStyles = { 
  screen: {...}, 
  line: {...} 
};

// sidebar.jsx
const sidebarStyles = { 
  container: {...}, 
  item: {...} 
};
```

**Or use inline styles** (recommended for small components):
```jsx
<div style={{ padding: 16, background: '#111' }}>...</div>
```

This is **non-negotiable**. Every time you write `const styles = {...}`, replace it with a specific name — otherwise loading multiple components blows up your stack.

### Rule 2: Scope is not shared — you must export manually

**Critical insight**: each `<script type="text/babel">` is compiled by Babel independently, and **scope does not cross between them**. The `Terminal` component defined in `components.jsx` is **undefined by default** in `pages.jsx`.

**Solution**: at the end of each component file, export the components/utilities you want shared onto `window`:

```jsx
// end of components.jsx
function Terminal(props) { ... }
function Line(props) { ... }
const colors = { green: '#...', red: '#...' };

Object.assign(window, {
  Terminal, Line, colors,
  // list everything you'll use elsewhere here
});
```

Then `pages.jsx` can use `<Terminal />` directly — JSX will resolve it via `window.Terminal`.

### Rule 3: Don't use `scrollIntoView`

`scrollIntoView` shoves the entire HTML container upward, breaking the web harness's layout. **Never use it.**

Alternatives:
```js
// scroll to a position inside a container
container.scrollTop = targetElement.offsetTop;

// or use element.scrollTo
container.scrollTo({
  top: targetElement.offsetTop - 100,
  behavior: 'smooth'
});
```

## Calling the Claude API (in HTML)

Some native design-agent environments (like Claude.ai Artifacts) come with `window.claude.complete` configured for free, but most agent environments (Claude Code / Codex / Cursor / Trae / etc.) **don't have it** locally.

If your HTML prototype needs to call an LLM for the demo (e.g., a chat interface), you have two options:

### Option A: Don't actually call — use a mock

Recommended for demo scenarios. Write a fake helper that returns canned responses:
```jsx
window.claude = {
  async complete(prompt) {
    await new Promise(r => setTimeout(r, 800)); // simulate latency
    return "This is a mock response. Replace with the real API for production.";
  }
};
```

### Option B: Actually call the Anthropic API

Requires an API key — the user must paste their own key into the HTML to run it. **Never hardcode the key in the HTML.**

```html
<input id="api-key" placeholder="Paste your Anthropic API key" />
<script>
window.claude = {
  async complete(prompt) {
    const key = document.getElementById('api-key').value;
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await res.json();
    return data.content[0].text;
  }
};
</script>
```

**Note**: calling the Anthropic API directly from a browser hits CORS. If the user's preview environment doesn't support a CORS bypass, this path won't work. Fall back to Option A's mock, or tell the user they need a proxy backend.

### Option C: Use the agent's own LLM to generate mock data

For local-only demos, you can temporarily call the current agent session's LLM (or a multi-model skill the user has installed) to generate mock response data, then hardcode it into the HTML. The HTML then runs entirely without any API at runtime.

## Standard HTML Starter Template

Copy this template as a skeleton for React prototypes:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Prototype Name</title>

  <!-- React + Babel pinned -->
  <script src="https://unpkg.com/react@18.3.1/umd/react.development.js" integrity="sha384-hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L" crossorigin="anonymous"></script>
  <script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.development.js" integrity="sha384-u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm" crossorigin="anonymous"></script>
  <script src="https://unpkg.com/@babel/standalone@7.29.0/babel.min.js" integrity="sha384-m08KidiNqLdpJqLq95G/LEi8Qvjl/xUYll3QILypMoQ65QorJ9Lvtp2RXYGBFj1y" crossorigin="anonymous"></script>

  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; width: 100%; }
    body { 
      font-family: -apple-system, 'SF Pro Text', sans-serif;
      background: #FAFAFA;
      color: #1A1A1A;
    }
    #root { min-height: 100vh; }
  </style>
</head>
<body>
  <div id="root"></div>

  <!-- Your component files -->
  <script type="text/babel" src="components.jsx"></script>

  <!-- Main entry -->
  <script type="text/babel">
    const { useState, useEffect } = React;

    function App() {
      return (
        <div style={{padding: 40}}>
          <h1>Hello</h1>
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
  </script>
</body>
</html>
```

## Common Errors and Fixes

**`styles is not defined` or `Cannot read property 'button' of undefined`**
→ You declared `const styles` in one file and another file overwrote it. Rename each to a specific name.

**`Terminal is not defined`**
→ Cross-file reference, scope doesn't carry over. At the end of the file that defines Terminal, add `Object.assign(window, {Terminal})`.

**Page is fully blank, no console errors**
→ Most likely a JSX syntax error that Babel didn't surface. Temporarily swap `babel.min.js` for the unminified `babel.js` — error messages get clearer.

**ReactDOM.createRoot is not a function**
→ Wrong version. Make sure you're on react-dom@18.3.1 (not 17 or anything else).

**`Objects are not valid as a React child`**
→ You rendered an object instead of JSX/string. Usually `{someObj}` should have been `{someObj.name}`.

## How to Split Up a Large Project

**Single files >1000 lines** are hard to maintain. Splitting strategy:

```
project/
├── index.html
├── src/
│   ├── primitives.jsx      # base elements: Button, Card, Badge...
│   ├── components.jsx      # business components: UserCard, PostList...
│   ├── pages/
│   │   ├── home.jsx        # home page
│   │   ├── detail.jsx      # detail page
│   │   └── settings.jsx    # settings page
│   ├── router.jsx          # simple router (React state switching)
│   └── app.jsx             # entry component
└── data.js                 # mock data
```

Load in order in HTML:
```html
<script type="text/babel" src="src/primitives.jsx"></script>
<script type="text/babel" src="src/components.jsx"></script>
<script type="text/babel" src="src/pages/home.jsx"></script>
<script type="text/babel" src="src/pages/detail.jsx"></script>
<script type="text/babel" src="src/pages/settings.jsx"></script>
<script type="text/babel" src="src/router.jsx"></script>
<script type="text/babel" src="src/app.jsx"></script>
```

**Every file must end with** `Object.assign(window, {...})` to export the things it shares.
