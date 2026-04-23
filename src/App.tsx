import { useEffect, useMemo, useState } from "react";

type ViewMode = "editor" | "preview";

const STORAGE_KEY = "editor-view-app:document";
const VIEW_KEY = "editor-view-app:view";

const DEFAULT_DOC = `# Welcome

Click **Switch to Editor View** to start editing.

- Type Markdown on the left
- See the live preview on the right
- Toggle between Editor and Preview using the header switch
`;

export default function App() {
  const [view, setView] = useState<ViewMode>(() => {
    const saved = localStorage.getItem(VIEW_KEY);
    return saved === "preview" ? "preview" : "editor";
  });
  const [doc, setDoc] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_DOC;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, doc);
  }, [doc]);

  useEffect(() => {
    localStorage.setItem(VIEW_KEY, view);
  }, [view]);

  const stats = useMemo(() => {
    const words = doc.trim().length === 0 ? 0 : doc.trim().split(/\s+/).length;
    return { chars: doc.length, words, lines: doc.split("\n").length };
  }, [doc]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden>◆</span>
          <span className="brand-name">Notepad</span>
        </div>

        <div className="view-toggle" role="tablist" aria-label="View mode">
          <button
            role="tab"
            aria-selected={view === "editor"}
            className={`toggle-btn ${view === "editor" ? "active" : ""}`}
            onClick={() => setView("editor")}
          >
            Editor View
          </button>
          <button
            role="tab"
            aria-selected={view === "preview"}
            className={`toggle-btn ${view === "preview" ? "active" : ""}`}
            onClick={() => setView("preview")}
          >
            Preview
          </button>
        </div>

        <div className="actions">
          <button
            className="ghost-btn"
            onClick={() => {
              setDoc(DEFAULT_DOC);
            }}
            title="Reset document"
          >
            Reset
          </button>
        </div>
      </header>

      <main className={`workspace ${view}`}>
        {view === "editor" ? (
          <section className="pane editor-pane" aria-label="Editor">
            <div className="pane-header">
              <span className="dot dot-r" />
              <span className="dot dot-y" />
              <span className="dot dot-g" />
              <span className="pane-title">document.md</span>
            </div>
            <textarea
              className="editor"
              value={doc}
              spellCheck={false}
              onChange={(e) => setDoc(e.target.value)}
              placeholder="Start typing…"
            />
          </section>
        ) : (
          <section className="pane preview-pane" aria-label="Preview">
            <div className="pane-header">
              <span className="dot dot-r" />
              <span className="dot dot-y" />
              <span className="dot dot-g" />
              <span className="pane-title">preview</span>
            </div>
            <article
              className="preview"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(doc) }}
            />
          </section>
        )}
      </main>

      <footer className="statusbar">
        <span>{stats.lines} lines</span>
        <span>{stats.words} words</span>
        <span>{stats.chars} chars</span>
        <span className="muted">Auto-saved locally</span>
      </footer>
    </div>
  );
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInline(s: string) {
  let out = escapeHtml(s);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|\W)\*([^*]+)\*/g, "$1<em>$2</em>");
  out = out.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>'
  );
  return out;
}

function renderMarkdown(src: string): string {
  const lines = src.split("\n");
  const html: string[] = [];
  let inList = false;
  let inCode = false;
  let codeBuf: string[] = [];

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const raw of lines) {
    if (raw.startsWith("```")) {
      if (!inCode) {
        closeList();
        inCode = true;
        codeBuf = [];
      } else {
        html.push(`<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(raw);
      continue;
    }

    const line = raw.trimEnd();
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      closeList();
      const level = h[1].length;
      html.push(`<h${level}>${renderInline(h[2])}</h${level}>`);
      continue;
    }
    const li = /^[-*]\s+(.*)$/.exec(line);
    if (li) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${renderInline(li[1])}</li>`);
      continue;
    }
    if (line.trim() === "") {
      closeList();
      continue;
    }
    closeList();
    html.push(`<p>${renderInline(line)}</p>`);
  }

  closeList();
  if (inCode) {
    html.push(`<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
  }
  return html.join("\n");
}
