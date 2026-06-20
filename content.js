/**
 * TermCheck Content Script
 * Auto-detects Terms & Conditions pages and injects a floating analysis button.
 */

(function () {
  // Skip if already injected
  if (window.__termcheckInjected) return;
  window.__termcheckInjected = true;

  // ─── T&C Detection Heuristics ────────────────────────────────────────────

  const TC_PATTERNS = [
    // URL patterns
    /\/terms/i,
    /\/tos/i,
    /\/terms-of-service/i,
    /\/terms-and-conditions/i,
    /\/terms-of-use/i,
    /\/legal/i,
    /\/privacy/i,
    /\/privacy-policy/i,
    /\/cookie-policy/i,
    /\/user-agreement/i,
    /\/end-user-license/i,
    /\/eula/i,
    /\/acceptable-use/i,
    /\/community-guidelines/i,
    /\/disclaimer/i,
    // Title patterns
    /terms\s+(of\s+)?(service|use|and\s+conditions|conditions)/i,
    /privacy\s+policy/i,
    /end[\s-]user\s+license/i,
    /cookie\s+policy/i,
    /user\s+agreement/i,
  ];

  // Link text patterns for pages that CONTAIN T&C links
  const TC_LINK_TEXT = [
    /terms\s+of\s+service/i,
    /terms\s+of\s+use/i,
    /terms\s+and\s+conditions/i,
    /privacy\s+policy/i,
    /user\s+agreement/i,
    /i\s+agree/i,
    /accept\s+terms/i,
    /agree\s+and\s+continue/i,
    /agree\s+to\s+terms/i,
  ];

  function isTermsPage() {
    const url = window.location.href.toLowerCase();
    const title = document.title.toLowerCase();
    const bodyText = document.body?.innerText?.toLowerCase().slice(0, 5000) || "";

    // Check URL
    for (const pattern of TC_PATTERNS) {
      if (pattern.test(url)) return true;
    }

    // Check title
    for (const pattern of TC_PATTERNS) {
      if (pattern.test(title)) return true;
    }

    // Check body headings for T&C content
    const headings = document.querySelectorAll("h1, h2, h3");
    for (const h of headings) {
      const text = h.textContent?.toLowerCase() || "";
      for (const pattern of TC_PATTERNS) {
        if (pattern.test(text)) return true;
      }
    }

    // Check for "I Agree" buttons
    const buttons = document.querySelectorAll("button, a[role='button'], input[type='submit']");
    for (const btn of buttons) {
      const text = btn.textContent?.toLowerCase() || btn.getAttribute("value")?.toLowerCase() || "";
      for (const pattern of TC_LINK_TEXT) {
        if (pattern.test(text)) return true;
      }
    }

    return false;
  }

  function findAgreeButton() {
    const selectors = [
      'button', 'a[role="button"]', 'input[type="submit"]',
      '[class*="agree"]', '[class*="accept"]', '[class*="consent"]',
    ];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      for (const el of elements) {
        const text = (el.textContent || "").toLowerCase().trim();
        if (
          text.includes("agree") ||
          text.includes("accept") ||
          text.includes("i accept") ||
          text.includes("i agree") ||
          text.includes("accept all") ||
          text.includes("agree and continue") ||
          text.includes("agree to terms")
        ) {
          return el;
        }
      }
    }
    return null;
  }

  // ─── Floating Widget ─────────────────────────────────────────────────────

  const ANALYZER_URL = typeof window !== "undefined"
    ? `${window.location.origin}`
    : "";

  function createWidget() {
    const widget = document.createElement("div");
    widget.id = "termcheck-widget";
    widget.innerHTML = `
      <div id="termcheck-btn" title="Analyze this T&C with TermCheck">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      </div>
      <div id="termcheck-tooltip">
        <strong>TermCheck</strong><br/>
        <span>Analyze this page for risks</span>
      </div>
    `;

    document.body.appendChild(widget);

    const btn = document.getElementById("termcheck-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        // Open the analyzer in a new tab with the current URL pre-filled
        const analyzerBase = "https://preview-*.space-z.ai";
        window.open(
          `${window.location.origin}/?url=${encodeURIComponent(window.location.href)}`,
          "_blank"
        );
      });
    }
  }

  function addWarningBadge(agreeBtn) {
    if (!agreeBtn) return;
    if (agreeBtn.closest("#termcheck-badge")) return;

    const badge = document.createElement("span");
    badge.id = "termcheck-badge";
    badge.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F97316" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
      <span style="font-size:10px; color:#F97316; margin-left:3px; vertical-align:middle; font-family:system-ui;">Analyze first</span>
    `;
    badge.style.cssText = "display:inline-flex; align-items:center; margin-left:8px; cursor:pointer; opacity:0.8; transition: opacity 0.2s;";
    badge.addEventListener("mouseenter", () => badge.style.opacity = "1");
    badge.addEventListener("mouseleave", () => badge.style.opacity = "0.8");
    badge.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      window.open(
        `${window.location.origin}/?url=${encodeURIComponent(window.location.href)}`,
        "_blank"
      );
    });

    // Insert after the agree button
    agreeBtn.parentNode?.insertBefore(badge, agreeBtn.nextSibling);
  }

  // ─── Initialize ──────────────────────────────────────────────────────────

  // Wait a bit for the page to fully load
  setTimeout(() => {
    if (isTermsPage()) {
      createWidget();
      const agreeBtn = findAgreeButton();
      if (agreeBtn) {
        addWarningBadge(agreeBtn);
      }
    }
  }, 1500);
})();
