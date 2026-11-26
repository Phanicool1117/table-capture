// Run: node extract.test.js
const assert = require("assert");
const { extract, toTSV, toCSV } = require("./extract.js");

const cell = (text, span = 1) => ({ textContent: text, colSpan: span });
const table = { rows: [
  { cells: [cell("Name"), cell("Q1", 2)] },      // merged header cell spans 2 columns
  { cells: [cell("Acme"), cell(" 10 "), cell("12")] },
  { cells: [cell("Foo\tBar"), cell("7")] },      // short row + tab in text
] };

const rows = extract(table);
assert.deepStrictEqual(rows, [["Name", "Q1", ""], ["Acme", "10", "12"], ["Foo Bar", "7", ""]]);
assert.strictEqual(toTSV(rows), "Name\tQ1\t\nAcme\t10\t12\nFoo Bar\t7\t");
assert.strictEqual(toCSV([['a"b', "c"]]), '"a""b","c"');
console.log("ok");
