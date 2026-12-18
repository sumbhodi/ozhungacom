// demo-welcome.js — the seed file the 🏁 monaco IDE opens on an empty card. a string (browsers
// can't fetch local files on file://), so a real, editable, previewable page ships inline.
// clean clinical demo — jar's voice, no IP. edit it → ▶ preview → it renders live.

window.MONACO_SEED = {
  name: 'welcome.html',
  mime: 'text/html',
  content: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>welcome — jar</title>
<style>
  body {
    font-family: system-ui, -apple-system, sans-serif;
    max-width: 38rem;
    margin: 4rem auto;
    padding: 0 1.5rem;
    color: #111;
    line-height: 1.6;
  }
  h1   { font-weight: 600; }
  code { background: #f3f3f3; padding: 2px 6px; border-radius: 4px; }
  .tip { color: #555; border-left: 3px solid #ddd; padding-left: 1rem; }
</style>
</head>
<body>
  <h1>🫙 this is a real file.</h1>
  <p>you're looking at <code>welcome.html</code> in jar's editor — a full code workspace, in your browser.</p>
  <p>change a word. change a color. then hit <b>▶ preview</b> to watch it render live.</p>
  <p class="tip">your own key, your own machine — nothing leaves the page. edit it, break it, ask the coder to fix it. — jar</p>
</body>
</html>`,
}
