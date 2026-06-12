# ContextGuard Lite

**Redact private data before using AI.**

ContextGuard Lite is a local-first privacy browser extension that helps you remove sensitive information from text and files before pasting or uploading them into AI tools like ChatGPT, Claude, or Gemini. Everything runs locally in your browser. No data is sent to any server.

## Features

- Scan and redact sensitive data from text and common file types
- Detect emails, phone numbers, URLs, SSNs, card-like numbers, API keys, secret lines, and student IDs
- Simple risk score (Low / Medium / High)
- Copy-safe output and clear previews
- Clean, beginner-friendly popup
- Floating button on AI websites for quick in-page scanning

## Install (Chrome / Edge)

1. Open `chrome://extensions` (Edge: `edge://extensions`)
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this `contextguard-lite` folder
5. Pin ContextGuard Lite to your toolbar, then click the icon to open the popup

## Test Text Scanning

1. Open the extension popup
2. Go to **Text Scanner**
3. Paste text containing an email, phone number, URL, or an `sk-...` style API key
4. Click **Scan & Redact**
5. Review the cleaned output and copy it

## Test File Scanning

1. Open the extension popup
2. Go to **File Scanner**
3. Click **Choose a file** and select a `.txt`, `.md`, `.csv`, or `.json` file
4. Click **Copy Clean File Text** or **Download Clean File**
5. Review the cleaned preview

## Supported File Types (v0.1)

- `.txt`
- `.md`
- `.csv`
- `.json`

## Supported Detection Patterns

- Email addresses
- Phone numbers
- URLs
- Social Security Number (SSN) patterns
- Credit-card-like number patterns
- API keys (OpenAI `sk-`, GitHub `ghp_`, Hugging Face `hf_`, Google `AIza...`)
- Secret lines (`password:`, `secret:`, `token:`, `api_key:`, etc.)
- Student ID lines (`student id:`, `student_id:`, `school id:`)

## Privacy Note

All scanning is performed directly in your browser. ContextGuard Lite does not collect, store, or transmit any user content.

## Limitations

- Detection is heuristic and may miss some sensitive values or creatively formatted data.
- PDF, DOCX, images, audio, spreadsheets, and other binary formats are not supported in v0.1.
- File-upload interception on AI websites is not automatic in v0.1.
- Always review cleaned output before sharing.

## Roadmap

- v0.2: additional detectors for bearer tokens, AWS keys, and database connection strings
- v1.0: improved false-positive handling and detections for passwords, secrets, and common configuration files
- v1.1: optional lightweight local classifier and compact download option for JSON redaction output
- v1.2: broader file support for Markdown, CSV/TSV, JSON, YAML, XML, and plain text
- v2.x: UX improvements, saved preferences, and incremental detection refinements

## License

MIT — see [LICENSE](LICENSE).
