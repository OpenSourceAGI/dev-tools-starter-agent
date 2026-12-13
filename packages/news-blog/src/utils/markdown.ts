/** Minimal markdown → HTML for demos. Prefer a real parser in production. */
export function renderMarkdown(source: string): string {
  const escaped = escapeHtml(source);
  const withCode = escaped.replace(
    /```([\s\S]*?)```/g,
    (_m, code: string) => `<pre><code>${code.trim()}</code></pre>`,
  );
  const withInline = withCode
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');

  const lines = withInline.split(/\n/);
  const html: string[] = [];
  let inList = false;

  for (const line of lines) {
    if (/^###\s+/.test(line)) {
      closeList();
      html.push(`<h3>${line.replace(/^###\s+/, "")}</h3>`);
    } else if (/^##\s+/.test(line)) {
      closeList();
      html.push(`<h2>${line.replace(/^##\s+/, "")}</h2>`);
    } else if (/^#\s+/.test(line)) {
      closeList();
      html.push(`<h1>${line.replace(/^#\s+/, "")}</h1>`);
    } else if (/^-\s+/.test(line)) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${line.replace(/^-\s+/, "")}</li>`);
    } else if (line.trim() === "") {
      closeList();
    } else if (line.startsWith("<pre>")) {
      closeList();
      html.push(line);
    } else {
      closeList();
      html.push(`<p>${line}</p>`);
    }
  }
  closeList();
  return html.join("\n");

  function closeList() {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
