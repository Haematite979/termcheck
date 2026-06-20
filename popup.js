/**
 * TermCheck Popup Script
 */

const urlInput = document.getElementById("urlInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const currentTabBtn = document.getElementById("currentTabBtn");
const status = document.getElementById("status");

// Enable analyze button when URL is entered
urlInput.addEventListener("input", () => {
  analyzeBtn.disabled = !urlInput.value.trim();
});

// Get current tab URL
async function getCurrentTabUrl() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab?.url || "";
}

// Initialize with current tab URL
getCurrentTabUrl().then((url) => {
  if (url && url.startsWith("http")) {
    urlInput.value = url;
    analyzeBtn.disabled = false;
  }
});

// Analyze from input
analyzeBtn.addEventListener("click", () => {
  const url = urlInput.value.trim();
  if (url) openAnalyzer(url);
});

// Enter key
urlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && urlInput.value.trim()) {
    openAnalyzer(urlInput.value.trim());
  }
});

// Analyze current tab
currentTabBtn.addEventListener("click", async () => {
  const url = await getCurrentTabUrl();
  if (url && url.startsWith("http")) {
    openAnalyzer(url);
  } else {
    status.textContent = "Cannot analyze this page";
    status.className = "status";
  }
});

function openAnalyzer(url) {
  status.textContent = "Opening analyzer...";
  status.className = "status detecting";

  // Open the web app analyzer in a new tab
  // In production, this would be the deployed app URL
  const appUrl = `${window.location.origin}/?url=${encodeURIComponent(url)}`;
  chrome.tabs.create({ url: appUrl });
}
