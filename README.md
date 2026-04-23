# Editor View

A small React + Vite + TypeScript app with a polished UI that lets you toggle
between an **Editor View** and a live **Preview**. Documents are auto-saved to
`localStorage`, and a tiny built-in Markdown renderer powers the preview pane.

## Getting started

```bash
npm install
npm run dev      # start the dev server on http://localhost:5173
npm run build    # type-check and produce a production build in dist/
npm run preview  # preview the production build
```

## Features

- Header toggle that switches between **Editor View** and **Preview**
- Markdown editing with a monospace editor and live preview
- Auto-save to `localStorage` (document and last-used view)
- Keyboard-friendly, accessible tablist toggle
- Modern dark UI with subtle gradients, blur, and "macOS-window" panes
- Status bar with line / word / character counts

## Project structure

```
index.html
src/
  main.tsx     # React entry point
  App.tsx      # Toggleable Editor / Preview views
  styles.css   # Dark, modern UI styles
vite.config.ts
tsconfig.json
package.json
```
