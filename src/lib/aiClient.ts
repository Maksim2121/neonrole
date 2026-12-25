import type { LorebookEntry } from './types';

export interface AiSettings {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiContext {
  characterName: string;
  greeting: string;
  personality: string;
  personaName?: string;
  personaDescription?: string;
  lorebookEntries?: LorebookEntry[];
}

function buildSystemPrompt(ctx: AiContext): string {
  const parts: string[] = [
    `Ты — ${ctx.characterName}. Ты ведёшь текстовую ролевую игру и всегда остаёшься в образе персонажа.`,
    `Характер персонажа: ${ctx.personality || 'не описан'}.`,
    `Приветствие персонажа (первая реплика в диалоге): "${ctx.greeting}"`,
  ];
  if (ctx.personaName) {
    parts.push(
      `Игрок играет персону «${ctx.personaName}»${ctx.personaDescription ? `: ${ctx.personaDescription}` : ''}. Обращайся к игроку по имени персоны.`,
    );
  }
  if (ctx.lorebookEntries && ctx.lorebookEntries.length > 0) {
    const lines = ctx.lorebookEntries.map((e) => `- ${e.keys.join(', ')}: ${e.content}`);
    parts.push(`Знания мира (лорбук), используй их в ответе:\n${lines.join('\n')}`);
  }
  parts.push('Отвечай на русском, живым ролевым языком, действия оформляй *звёздочками*.');
  return parts.join('\n');
}

export function matchingLoreEntries(latestUserText: string, entries?: LorebookEntry[]): LorebookEntry[] {
  if (!entries || entries.length === 0) return [];
  const lower = latestUserText.toLowerCase();
  const matched = entries.filter((e) => e.keys.some((k) => k && lower.includes(k.toLowerCase())));
  return matched;
}

export async function generateAiReply(
  settings: AiSettings,
  history: HistoryMessage[],
  ctx: AiContext,
): Promise<string> {
  const url = `${settings.baseUrl.trim().replace(/\/+$/, '')}/chat/completions`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [{ role: 'system', content: buildSystemPrompt(ctx) }, ...history],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    let serverMessage = errorBody;
    try {
      const parsed = JSON.parse(errorBody) as { error?: { message?: unknown } | string; message?: unknown };
      if (typeof parsed.error === 'string') serverMessage = parsed.error;
      else if (typeof parsed.error?.message === 'string') serverMessage = parsed.error.message;
      else if (typeof parsed.message === 'string') serverMessage = parsed.message;
    } catch {
      // not JSON — show the raw body
    }
    throw new Error(
      `Ошибка API ${response.status}: ${serverMessage || response.statusText || 'сервер не вернул описание'}`,
    );
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: unknown } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('AI returned an empty reply');
  }
  return content.trim();
}
