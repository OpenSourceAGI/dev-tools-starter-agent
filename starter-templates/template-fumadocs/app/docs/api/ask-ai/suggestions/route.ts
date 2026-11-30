/**
 * @file route.ts
 * @description POST the page text, get back 4 suggested follow-up questions for
 * the "Ask AI about this page" dropdown as `{ questions, source }`.
 *
 * Uses any OpenAI-compatible chat completions API (OpenAI, Groq, OpenRouter,
 * Together, a local server...). Without `AI_API_KEY` it answers with heuristic
 * questions built from the page's headings (`source: "headings"`), so the
 * dropdown works out of the box.
 */
import {
  buildQuestionsPrompt,
  headingQuestions,
  MAX_PAGE_CHARS,
  parseQuestions,
  QUESTION_COUNT,
} from '@/lib/ask-ai/suggestions';

export const dynamic = 'force-dynamic';

const MAX_BODY_CHARS = MAX_PAGE_CHARS * 4;

function config() {
  const key = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  return {
    key,
    baseUrl: (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
    model: process.env.AI_MODEL || 'gpt-4o-mini',
  };
}

async function askModel(prompt: string, refresh: boolean): Promise<string[]> {
  const { key, baseUrl, model } = config();
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: refresh ? 1 : 0.6,
      messages: [{ role: 'user', content: prompt }],
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Model request failed: ${response.status}`);
  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return parseQuestions(data.choices?.[0]?.message?.content ?? '', QUESTION_COUNT);
}

export async function POST(request: Request) {
  let body: { title?: unknown; content?: unknown; refresh?: unknown; avoid?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Expected a JSON body' }, { status: 400 });
  }
  const title = typeof body.title === 'string' ? body.title.slice(0, 300) : '';
  const content = typeof body.content === 'string' ? body.content.slice(0, MAX_BODY_CHARS) : '';
  const refresh = body.refresh === true;
  const avoid = Array.isArray(body.avoid)
    ? body.avoid.filter((q): q is string => typeof q === 'string').slice(0, QUESTION_COUNT)
    : [];
  if (!content.trim() && !title.trim()) {
    return Response.json({ error: 'Send the page `content` or `title`' }, { status: 400 });
  }

  if (config().key && content.trim()) {
    try {
      const questions = await askModel(buildQuestionsPrompt({ title, page: content, avoid }), refresh);
      if (questions.length) return Response.json({ questions, source: 'ai' });
    } catch {
      // fall back to heading questions below
    }
  }
  return Response.json({ questions: headingQuestions(content, title), source: 'headings' });
}
