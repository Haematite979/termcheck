/**
 * TermCheck Background Service Worker
 * Handles extension icon click and badge updates.
 */

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "TC_DETECTED") {
    // Set badge to indicate T&C page detected
    chrome.action.setBadgeText({ text: "!", tabId: sender.tab?.id });
    chrome.action.setBadgeBackgroundColor({
      color: "#F97316",
      tabId: sender.tab?.id,
    });
    sendResponse({ ok: true });
  }
});

// When the extension icon is clicked, open the analyzer
chrome.action.onClicked.addListener((tab) => {
  if (tab?.url) {
    const analyzerUrl = chrome.runtime.getURL("popup.html");
    chrome.tabs.create({
      url: `${analyzerUrl}?url=${encodeURIComponent(tab.url)}`,
    });
  }
});
