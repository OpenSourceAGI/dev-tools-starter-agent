/**
 * @file suggestions.ts
 * @description Follow-up question suggestions for the "Ask AI about this page"
 * dropdown: the editable prompt, a parser for the model's reply, and a
 * heading-based fallback used when no LLM is configured or the call fails.
 * Pure functions only, so both the API route and the browser can import it.
 */

/** How many suggested questions the dropdown shows. */
export const QUESTION_COUNT = 4;

/** Longest page text, in characters, sent to the model. */
export const MAX_PAGE_CHARS = 12000;

/**
 * The prompt that turns a page into suggested questions. Edit it freely;
 * `{count}`, `{title}` and `{page}` are filled in by {@link buildQuestionsPrompt}.
 */
export const SUGGESTED_QUESTIONS_PROMPT = `Given this documentation page, write {count} insightful follow-up questions a reader might ask about it.

Rules:
- Ground every question in the page: refer to its specific concepts, options, steps or trade-offs.
- Prefer "how", "why" and "what happens if" questions over yes/no questions or generic ones such as "What is this page about?".
- Each question must be self-contained, under 140 characters, and end with a question mark.
- Do not repeat or rephrase one another.{avoid}

Reply with only a JSON array of {count} strings, and nothing else.

Page title: {title}

Page:
"""
{page}
"""`;

/** Fill {@link SUGGESTED_QUESTIONS_PROMPT}; `avoid` lists questions not to repeat. */
export function buildQuestionsPrompt({
  title = "",
  page,
  count = QUESTION_COUNT,
  avoid = [],
}: {
  title?: string;
  page: string;
  count?: number;
  avoid?: string[];
}): string {
  const avoidRule = avoid.length
    ? `\n- Do not ask any of these already-suggested questions:\n${avoid.map((q) => `  - ${q}`).join('\n')}`
    : '';
  return SUGGESTED_QUESTIONS_PROMPT.replaceAll('{count}', String(count))
    .replace('{avoid}', () => avoidRule)
    .replace('{title}', () => title || 'Untitled')
    .replace('{page}', () => page.slice(0, MAX_PAGE_CHARS));
}

function clean(questions: unknown[], count: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of questions) {
    if (typeof raw !== 'string') continue;
    const q = raw
      .replace(/^\s*(\d+[.)]|[-*•])\s*/, '')
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (q.length < 8) continue;
    const question = q.endsWith('?') ? q : `${q.replace(/[.!]+$/, '')}?`;
    const key = question.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(question);
    if (out.length === count) break;
  }
  return out;
}

/**
 * Read the model's reply: a JSON array (optionally in a code fence), or, failing
 * that, one question per line. Returns at most `count` unique questions.
 */
export function parseQuestions(reply: string, count = QUESTION_COUNT): string[] {
  const text = reply.trim();
  const json = text.match(/\[[\s\S]*\]/)?.[0];
  if (json) {
    try {
      const parsed: unknown = JSON.parse(json);
      if (Array.isArray(parsed)) return clean(parsed, count);
    } catch {
      // fall through to line parsing
    }
  }
  return clean(text.split('\n'), count);
}

const HEADING_TEMPLATES = [
  (h: string) => `How does ${h} work, and when should I use it?`,
  (h: string) => `What are the common pitfalls with ${h}?`,
  (h: string) => `Can you show a practical example of ${h}?`,
  (h: string) => `How do I configure or customize ${h}?`,
];

/**
 * Heuristic questions from a page's Markdown headings (or its title). Used when
 * no LLM is configured, so the dropdown still has something useful to offer.
 */
export function headingQuestions(
  content: string,
  title = '',
  count = QUESTION_COUNT,
): string[] {
  const headings = [
    ...content
      .replace(/```[\s\S]*?```/g, '')
      .matchAll(/^#{2,4}\s+(.+?)\s*#*\s*$/gm),
  ]
    .map((m) =>
      m[1]
        .replace(/[`*_]|\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\{#[^}]*\}/g, '')
        .trim(),
    )
    .filter((h) => h.length > 2 && h.length < 80);

  const subjects = [...new Set(headings)];
  if (title && subjects.length < count) subjects.push(title);
  const unique = [...new Set(subjects)];
  if (!unique.length) return [];

  return Array.from({ length: Math.min(count, unique.length * HEADING_TEMPLATES.length) }, (_, i) =>
    HEADING_TEMPLATES[i % HEADING_TEMPLATES.length](unique[i % unique.length]),
  );
}
