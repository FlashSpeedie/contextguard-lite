// content.js
(function () {
  if (!isPlainHtmlBrowserContext()) return;

  const STYLE_ID = "contextguard-lite-styles";
  const CSS = `
    #ctxguard-fab {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 2147483647;
      border: 1px solid #e2e8f0;
      border-radius: 999px;
      background: #ffffff;
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 13px;
      font-weight: 600;
      padding: 10px 14px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    #ctxguard-fab:hover {
      background: #f8fafc;
    }
    #ctxguard-overlay {
      position: fixed;
      right: 16px;
      bottom: 60px;
      z-index: 2147483647;
      width: 340px;
      max-width: calc(100vw - 32px);
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 13px;
      color: #0f172a;
      display: none;
    }
    #ctxguard-overlay.open {
      display: block;
    }
    .ctxguard-header {
      padding: 12px 14px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ctxguard-title {
      font-weight: 700;
      font-size: 14px;
    }
    .ctxguard-body {
      padding: 12px 14px;
    }
    .ctxguard-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    .ctxguard-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .ctxguard-badge.low { background: #dcfce7; color: #166534; }
    .ctxguard-badge.medium { background: #fef9c3; color: #854d0e; }
    .ctxguard-badge.high { background: #fee2e2; color: #991b1b; }
    .ctxguard-actions {
      display: flex;
      gap: 8px;
      margin-top: 10px;
    }
    .ctxguard-btn {
      flex: 1;
      border: none;
      border-radius: 6px;
      padding: 8px 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .ctxguard-btn.primary {
      background: #2563eb;
      color: #fff;
    }
    .ctxguard-btn.primary:hover {
      background: #1d4ed8;
    }
    .ctxguard-btn.secondary {
      background: #e2e8f0;
      color: #334155;
    }
    .ctxguard-close {
      background: transparent;
      border: none;
      font-size: 16px;
      cursor: pointer;
      color: #64748b;
    }
    .ctxguard-empty {
      color: #64748b;
      font-size: 12px;
    }
  `;

  function appendStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function getRiskLabel(level) {
    return level === "high" ? "High" : level === "medium" ? "Medium" : "Low";
  }

  function findEditable() {
    const active = document.activeElement;
    if (active && ["INPUT", "TEXTAREA"].includes(active.tagName) && active.tagName !== "INPUT") {
      return active;
    }
    if (active && active.isContentEditable) {
      return active;
    }

    const candidates = [
      ...document.querySelectorAll("textarea"),
      ...document.querySelectorAll("div[contenteditable='true']"),
      ...document.querySelectorAll('[role="textbox"]')
    ];
    return candidates[0] || null;
  }

  function createOverlay() {
    const overlay = document.createElement("div");
    overlay.id = "ctxguard-overlay";
    overlay.innerHTML = `
      <div class="ctxguard-header">
        <span class="ctxguard-title">ContextGuard</span>
        <button class="ctxguard-close" aria-label="Close">x</button>
      </div>
      <div class="ctxguard-body">
        <div class="ctxguard-meta">
          <span class="ctxguard-empty">No text detected.</span>
          <span class="ctxguard-badge low"></span>
        </div>
        <div class="ctxguard-actions">
          <button class="ctxguard-btn secondary" data-action="close">Close</button>
          <button class="ctxguard-btn primary" data-action="replace">Replace current text</button>
          <button class="ctxguard-btn primary" data-action="copy">Copy redacted text</button>
        </div>
      </div>
    `;

    overlay.querySelector(".ctxguard-close").addEventListener("click", () => closeOverlay());
    overlay.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-action");
        if (action === "close") closeOverlay();
        else if (action === "copy") copyRedacted();
        else if (action === "replace") replaceText();
      });
    });

    return overlay;
  }

  function isPlainHtmlBrowserContext() {
    try {
      const url = window.location.href;
      if (!url) return false;
      const proto = new URL(url).protocol;
      return proto === "http:" || proto === "https:";
    } catch {
      return true;
    }
  }

  function getCurrentText() {
    const el = findEditable();
    if (!el) return "";
    if (typeof el.value !== "undefined") return String(el.value);
    if (typeof el.textContent !== "undefined") return String(el.textContent);
    return "";
  }

  let currentRedacted = "";

  function updateOverlay(text) {
    const overlay = document.getElementById("ctxguard-overlay");
    if (!overlay) return;

    const findings = redactor.scanText(text);
    currentRedacted = redactor.redactText(text);
    const level = redactor.getRiskLevel(findings);

    const meta = overlay.querySelector(".ctxguard-meta");
    meta.innerHTML = `
      <span>${findings.length} sensitive item${findings.length === 1 ? "" : "s"} found.</span>
      <span class="ctxguard-badge ${level}">${level.charAt(0).toUpperCase() + level.slice(1)}</span>
    `;

    const actions = overlay.querySelector(".ctxguard-actions");
    if (findings.length === 0) {
      actions.innerHTML = `<button class="ctxguard-btn secondary" data-action="close">Close</button>`;
      attachAction(actions, "close", closeOverlay);
    } else {
      actions.innerHTML = `
        <button class="ctxguard-btn secondary" data-action="close">Close</button>
        <button class="ctxguard-btn primary" data-action="replace">Replace current text</button>
        <button class="ctxguard-btn primary" data-action="copy">Copy redacted text</button>
      `;
      attachAction(actions, "close", closeOverlay);
      attachAction(actions, "copy", copyRedacted);
      attachAction(actions, "replace", replaceText);
    }
  }

  function attachAction(container, action, handler) {
    const btn = container.querySelector(`button[data-action="${action}"]`);
    if (btn) btn.addEventListener("click", handler);
  }

  function openOverlay() {
    const overlay = document.getElementById("ctxguard-overlay");
    if (!overlay) return;
    const text = getCurrentText();
    updateOverlay(text);
    overlay.classList.add("open");
  }

  function closeOverlay() {
    const overlay = document.getElementById("ctxguard-overlay");
    if (overlay) overlay.classList.remove("open");
  }

  function copyRedacted() {
    if (!currentRedacted) return;
    navigator.clipboard.writeText(currentRedacted).catch(() => {});
  }

  function replaceText() {
    const el = findEditable();
    if (!el || !currentRedacted) return;
    if (typeof el.value !== "undefined") {
      el.value = currentRedacted;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (typeof el.textContent !== "undefined") {
      el.textContent = currentRedacted;
    }
    closeOverlay();
  }

  function analyzeInPage() {
    return {};
  }

  function injectUI() {
    if (document.getElementById("ctxguard-fab")) return;
    appendStyle();

    const fab = document.createElement("button");
    fab.id = "ctxguard-fab";
    fab.textContent = "ContextGuard";
    fab.addEventListener("click", openOverlay);

    const overlay = createOverlay();

    document.body.appendChild(fab);
    document.body.appendChild(overlay);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectUI);
  } else {
    injectUI();
  }
})();
