/**
 * @file page-ask-ai-button.tsx
 * @description The page header's "Ask AI" dropdown with four suggested
 * questions generated from the page by `/docs/api/ask-ai/suggestions`.
 * It is a client component because the suggestions loader is a function.
 */
'use client';

import { AskAIButton, type SuggestionContext } from 'ask-ai-button';
import { headingQuestions, QUESTION_COUNT } from '@/lib/ask-ai/suggestions';

const ENDPOINT = '/docs/api/ask-ai/suggestions';

/** Last questions shown per page, so Suggest can ask for different ones. */
const shown = new Map<string, string[]>();

type Context = SuggestionContext & { refresh?: boolean };

async function loadQuestions(context: Context): Promise<string[]> {
  const content = context.content ?? '';
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: context.title,
        content,
        refresh: context.refresh === true,
        avoid: context.refresh ? shown.get(context.pageUrl) : undefined,
      }),
    });
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as { questions?: string[] };
    if (data.questions?.length) {
      shown.set(context.pageUrl, data.questions);
      return data.questions.slice(0, QUESTION_COUNT);
    }
  } catch {
    // fall back to questions built from the page's headings
  }
  return headingQuestions(content, context.title);
}

export function PageAskAIButton(props: {
  markdownUrl: string;
  title?: string;
  githubUrl?: string;
}) {
  return <AskAIButton {...props} suggestedQuestions={loadQuestions} />;
}
