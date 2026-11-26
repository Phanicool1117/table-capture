// UI + picker. Injected on toolbar click; guarded so repeated clicks reuse one instance.
if (!window.__tc) {
  const KEY = "recipe:" + location.origin + location.pathname;
  const TARGET = 'table,[role="grid"],[role="table"],[role="treegrid"]';
  let hovered = null;
  let panel = null;

  function selectorFor(el) {
    const parts = [];
    for (; el && el.nodeType === 1 && el !== document.body; el = el.parentElement) {
      if (el.id) { parts.unshift("#" + CSS.escape(el.id)); break; }
      const same = Array.from(el.parentElement.children).filter((c) => c.tagName === el.tagName);
      parts.unshift(el.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(el) + 1})` : ""));
    }
    return parts.join(" > ");
  }

  const store = {
    get: () => chrome.storage.local.get(KEY).then((o) => o[KEY]),
    set: (selector) => chrome.storage.local.set({ [KEY]: selector }),
  };

  function closePanel() { panel?.remove(); panel = null; }

  function show(rows, msg) {
    closePanel();
    panel = document.createElement("div");
    panel.style.cssText = "all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#fff;color:#111;font:14px system-ui,sans-serif;padding:12px 14px;border-radius:10px;box-shadow:0 4px 24px rgba(0,0,0,.3);display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:360px";
    const label = document.createElement("span");
    label.textContent = msg || `${rows.length} rows × ${rows[0]?.length ?? 0} columns`;
    panel.append(label);
    const btn = (text, fn) => {
      const b = document.createElement("button");
      b.textContent = text;
      b.style.cssText = "all:initial;cursor:pointer;font:13px system-ui,sans-serif;padding:5px 10px;border-radius:6px;background:#1a73e8;color:#fff";
      b.onclick = fn;
      panel.append(b);
    };
    if (rows.length) {
      btn("Copy for Sheets", async () => {
        try { await navigator.clipboard.writeText(TC_EXTRACT.toTSV(rows)); label.textContent = "Copied. Paste into your Sheet."; }
        catch { label.textContent = "Copy blocked by this page. Use Download CSV."; }
      });
      btn("Download CSV", () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([TC_EXTRACT.toCSV(rows)], { type: "text/csv" }));
        a.download = "table.csv";
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }
    btn("Pick another", pick);
    btn("✕", closePanel);
    document.documentElement.append(panel);
  }

  function pick() {
    closePanel();
    const old = document.documentElement.style.cursor;
    document.documentElement.style.cursor = "crosshair";
    const clear = () => { if (hovered) hovered.style.outline = hovered.__o ?? ""; hovered = null; };
    const stop = () => {
      clear();
      document.documentElement.style.cursor = old;
      document.removeEventListener("mousemove", move, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", key, true);
    };
    const move = (e) => {
      const t = e.target.closest?.(TARGET);
      if (t === hovered) return;
      clear();
      hovered = t;
      if (t) { t.__o = t.style.outline; t.style.outline = "3px solid #1a73e8"; }
    };
    const click = async (e) => {
      const t = e.target.closest?.(TARGET);
      if (!t) return; // let clicks outside tables behave normally until one is picked
      e.preventDefault(); e.stopPropagation();
      stop();
      await store.set(selectorFor(t));
      capture(t);
    };
    const key = (e) => { if (e.key === "Escape") stop(); };
    document.addEventListener("mousemove", move, true);
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", key, true);
  }

  function capture(el) {
    const rows = TC_EXTRACT.extract(el);
    show(rows, rows.length ? undefined : "That table is empty.");
  }

  async function run() {
    const sel = await store.get();
    let el = null;
    try { el = sel && document.querySelector(sel); } catch { /* stale selector */ }
    if (el) capture(el); // recipe saved for this page: capture again in one click
    else pick(); // no recipe yet, or the saved table is gone: pick again
  }

  window.__tc = { run };
}
