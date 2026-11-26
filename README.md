# Table Capture

Click any table on a web page, copy it into Google Sheets or download a CSV, and re-capture the same table next week in one click.

- Works with standard HTML tables and ARIA grids.
- Remembers the table you picked on each page (stored locally in your browser).
- No account, no servers, nothing leaves your browser.

## Install (unpacked)

1. Open `chrome://extensions` and turn on Developer mode.
2. Click **Load unpacked** and choose this folder.
3. Open a page with a table, click the extension button, then click the table.

## Limits

- Tables drawn with plain `div` elements are not supported yet.
- Rows that only load as you scroll are not captured.
- Works only while the page is open; there is no scheduling.

## Develop

```
node extract.test.js
```

## Privacy

Table Capture processes page content entirely inside your browser. It collects, stores and transmits no personal data. It saves one setting per page (which table you picked) in local browser storage.

## Support

pickorgrab@gmail.com
