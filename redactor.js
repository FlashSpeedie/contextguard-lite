(function () {
  function scanText(text) {
    const findings = [];
    if (!text) return findings;

    const patterns = [
      {
        type: "email",
        label: "Email",
        regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
        replacement: "[EMAIL_REDACTED]"
      },
      {
        type: "phone",
        label: "Phone",
        regex: /\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g,
        replacement: "[PHONE_REDACTED]"
      },
      {
        type: "url",
        label: "URL",
        regex: /\bhttps?:\/\/[^\s]+/gi,
        replacement: "[URL_REDACTED]"
      },
      {
        type: "ssn",
        label: "SSN",
        regex: /\b\d{3}[-\s]\d{2}[-\s]\d{4}\b/g,
        replacement: "[SSN_REDACTED]"
      },
      {
        type: "card",
        label: "Card",
        regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
        replacement: "[CARD_REDACTED]"
      },
      {
        type: "api_key",
        label: "API Key",
        regex: /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|hf_[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{20,})\b/g,
        replacement: "[API_KEY_REDACTED]"
      },
      {
        type: "secret",
        label: "Secret",
        regex: /\b(password|passwd|pwd|secret|token|api_key)\s*[:=]\s*[^\n\r]+/gi,
        replacement: function (match) {
          const separator = match.includes("=") ? "=" : ":";
          const key = match.split(separator)[0].trim();
          return key + separator + " [SECRET_REDACTED]";
        }
      },
      {
        type: "student_id",
        label: "Student ID",
        regex: /\b(student\s*id|student_id|school\s*id)\s*[:=]\s*[^\n\r]+/gi,
        replacement: function (match) {
          const separator = match.includes("=") ? "=" : ":";
          const key = match.split(separator)[0].trim();
          return key + separator + " [STUDENT_ID_REDACTED]";
        }
      }
    ];

    for (const pattern of patterns) {
      let match;
      const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
      while ((match = regex.exec(text)) !== null) {
        findings.push({
          type: pattern.type,
          label: pattern.label,
          value: match[0],
          index: match.index
        });
      }
    }

    return findings;
  }

  function redactText(text) {
    if (!text) return "";

    const patterns = [
      { regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, replacement: "[EMAIL_REDACTED]" },
      { regex: /\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g, replacement: "[PHONE_REDACTED]" },
      { regex: /\bhttps?:\/\/[^\s]+/gi, replacement: "[URL_REDACTED]" },
      { regex: /\b\d{3}[-\s]\d{2}[-\s]\d{4}\b/g, replacement: "[SSN_REDACTED]" },
      { regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g, replacement: "[CARD_REDACTED]" },
      { regex: /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|hf_[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{20,})\b/g, replacement: "[API_KEY_REDACTED]" },
      {
        regex: /\b(password|passwd|pwd|secret|token|api_key)\s*[:=]\s*[^\n\r]+/gi,
        replacement: function (match) {
          const separator = match.includes("=") ? "=" : ":";
          const key = match.split(separator)[0].trim();
          return key + separator + " [SECRET_REDACTED]";
        }
      },
      {
        regex: /\b(student\s*id|student_id|school\s*id)\s*[:=]\s*[^\n\r]+/gi,
        replacement: function (match) {
          const separator = match.includes("=") ? "=" : ":";
          const key = match.split(separator)[0].trim();
          return key + separator + " [STUDENT_ID_REDACTED]";
        }
      }
    ];

    let output = text;
    for (const pattern of patterns) {
      output = output.replace(pattern.regex, pattern.replacement);
    }

    return output;
  }

  function getRiskLevel(findings) {
    const total = findings.length;
    const highRisk = findings.some(function (item) {
      return ["ssn", "card", "api_key", "secret"].includes(item.type);
    });

    if (highRisk || total >= 5) return "high";
    if (total >= 2) return "medium";
    return "low";
  }

  function summarizeFindings(findings) {
    if (!findings.length) {
      return "<p>No sensitive items found.</p>";
    }

    const counts = {};
    for (const item of findings) {
      counts[item.label] = (counts[item.label] || 0) + 1;
    }

    return Object.entries(counts)
      .map(function ([label, count]) {
        return "<p><strong>" + label + ":</strong> " + count + "</p>";
      })
      .join("");
  }

  window.redactor = {
    scanText: scanText,
    redactText: redactText,
    getRiskLevel: getRiskLevel,
    summarizeFindings: summarizeFindings
  };
})();
