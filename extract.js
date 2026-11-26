// Pure extraction helpers. Work on real DOM tables and ARIA grids.
// shortcut: no div-based grids and no virtualized rows, add repeated-row detection when users ask.
const TC_EXTRACT = (() => {
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();

  function rowsOf(el) {
    if (el.rows) {
      return Array.from(el.rows).map((r) => Array.from(r.cells).map((c) => ({ text: clean(c.textContent), span: c.colSpan || 1 })));
    }
    const rows = Array.from(el.querySelectorAll('[role="row"]'));
    return rows.map((r) =>
      Array.from(r.querySelectorAll('[role="columnheader"],[role="gridcell"],[role="cell"],[role="rowheader"]')).map((c) => ({
        text: clean(c.textContent),
        span: parseInt(c.getAttribute("aria-colspan") || "1", 10) || 1,
      }))
    );
  }

  // Returns a rectangular array of strings; merged cells are padded with blanks so columns stay aligned.
  function extract(el) {
    const rows = rowsOf(el).map((cells) => cells.flatMap((c) => [c.text, ...Array(c.span - 1).fill("")]));
    const width = Math.max(0, ...rows.map((r) => r.length));
    return rows.filter((r) => r.length).map((r) => r.concat(Array(width - r.length).fill("")));
  }

  const toTSV = (rows) => rows.map((r) => r.map((c) => c.replace(/[\t\r\n]+/g, " ")).join("\t")).join("\n");
  const toCSV = (rows) => rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\r\n");

  return { extract, toTSV, toCSV };
})();

if (typeof module !== "undefined") module.exports = TC_EXTRACT;
