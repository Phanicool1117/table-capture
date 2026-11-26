// Toolbar click: inject the extractor + UI into the current tab, then run it.
chrome.action.onClicked.addListener(async (tab) => {
  try {
    const target = { target: { tabId: tab.id } };
    const [{ result: injected }] = await chrome.scripting.executeScript({ ...target, func: () => !!window.__tc });
    if (!injected) await chrome.scripting.executeScript({ ...target, files: ["extract.js", "content.js"] }); // re-injecting would redeclare TC_EXTRACT
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => window.__tc.run() });
  } catch (e) {
    console.warn("Table Capture can't run on this page:", e.message); // e.g. chrome:// pages
  }
});
