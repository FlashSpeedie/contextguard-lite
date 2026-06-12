// popup.js
(function () {
  // Tab switching
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".tab-content");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-tab");
      tabs.forEach((t) => t.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`tab-${target}`).classList.add("active");
    });
  });

  const inputText = document.getElementById("input-text");
  const outputText = document.getElementById("output-text");
  const scoreCard = document.getElementById("score-card");
  const riskBadge = document.getElementById("risk-badge");
  const categorySummary = document.getElementById("category-summary");
  const btnScan = document.getElementById("btn-scan");
  const btnClear = document.getElementById("btn-clear");
  const btnCopy = document.getElementById("btn-copy");

  btnScan.addEventListener("click", () => {
    const raw = inputText.value || "";
    if (!raw) {
      alert("Please paste text to scan first.");
      return;
    }
    const redacted = redactor.redactText(raw);
    const findings = redactor.scanText(raw);
    outputText.value = redacted;
    btnCopy.disabled = !redacted;

    const level = redactor.getRiskLevel(findings);
    riskBadge.textContent = level.charAt(0).toUpperCase() + level.slice(1);
    riskBadge.className = "badge " + level;
    categorySummary.innerHTML = redactor.summarizeFindings(findings);
    scoreCard.classList.remove("hidden");
  });

  btnClear.addEventListener("click", () => {
    inputText.value = "";
    outputText.value = "";
    btnCopy.disabled = true;
    scoreCard.classList.add("hidden");
    categorySummary.innerHTML = "";
  });

  btnCopy.addEventListener("click", async () => {
    const text = outputText.value || "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showCopyFeedback(btnCopy);
    } catch (e) {
      console.error("Copy failed:", e);
    }
  });

  const fileInput = document.getElementById("file-input");
  const fileStatus = document.getElementById("file-status");
  const fileOutput = document.getElementById("file-output");
  const fileCounts = document.getElementById("file-counts");
  const fileCategorySummary = document.getElementById("file-category-summary");
  const btnDownload = document.getElementById("btn-download");
  const btnCopyFile = document.getElementById("btn-copy-file");

  let currentFileText = "";
  let currentRedactedText = "";
  let currentFileName = "";

  fileInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = [".txt", ".md", ".csv", ".json"];
    const ext = getExtension(file.name).toLowerCase();
    if (!allowed.includes("." + ext)) {
      showFileStatus("Unsupported file type.", true);
      return;
    }

    currentFileName = file.name;
    fileStatus.classList.remove("hidden", "error");
    fileStatus.textContent = `Selected: ${file.name}`;

    try {
      currentFileText = await readFileAsText(file);
      const findings = redactor.scanText(currentFileText);
      currentRedactedText = redactor.redactText(currentFileText);
      fileOutput.value = currentRedactedText;

      const level = redactor.getRiskLevel(findings);
      const label = level.charAt(0).toUpperCase() + level.slice(1);
      fileCategorySummary.innerHTML = redactor.summarizeFindings(findings);
      fileCounts.classList.remove("hidden");

      btnDownload.disabled = false;
      btnCopyFile.disabled = false;
    } catch (err) {
      showFileStatus("Failed to read file.", true);
      console.error(err);
    }
  });

  btnDownload.addEventListener("click", () => {
    if (!currentRedactedText) return;
    const blob = new Blob([currentRedactedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    downloadUrl(url, baseName(currentFileName));
  });

  btnCopyFile.addEventListener("click", async () => {
    const text = fileOutput.value || "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showCopyFeedback(btnCopyFile);
    } catch (e) {
      console.error("Copy failed:", e);
    }
  });

  function showFileStatus(message, isError = false) {
    fileStatus.textContent = message;
    fileStatus.classList.remove("hidden", "error");
    if (isError) fileStatus.classList.add("error");
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  function downloadUrl(url, name) {
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  function getExtension(name) {
    const parts = name.split(".");
    return parts.length > 1 ? parts.pop() : "";
  }

  function baseName(name) {
    const ext = getExtension(name);
    if (!ext) return name + "-clean";
    return name.slice(0, 0 - ext.length - 1) + "-clean." + ext;
  }

  function showCopyFeedback(button) {
    const original = button.textContent;
    button.textContent = "Copied!";
    setTimeout(() => {
      button.textContent = original;
    }, 1400);
  }
})();
