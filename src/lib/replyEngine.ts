import type { LorebookEntry } from './types';

export interface ReplyContext {
  characterName: string;
  greeting: string;
  personality: string;
  personaName?: string;
  lorebookEntries?: LorebookEntry[];
}

function matchLore(text: string, entries?: LorebookEntry[]): string | null {
  if (!entries || entries.length === 0) return null;
  const lower = text.toLowerCase();
  for (const entry of entries) {
    for (const key of entry.keys) {
      if (key && lower.includes(key.toLowerCase())) return entry.content;
    }
  }
  return null;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateReply(text: string, ctx: ReplyContext): string {
  const t = text.trim();
  const who = ctx.personaName ? ctx.personaName : 'незнакомец';
  const lore = matchLore(t, ctx.lorebookEntries);
  if (lore) {
    return `*на минуту задумывается* \n\n"${lore}"\n\nТы знаешь о мире больше, чем кажется, ${who}. Это интересно.`;
  }

  if (/[?؟]\s*$/.test(t)) {
    return pick([
      `Хороший вопрос, ${who}. Думаю, всё зависит от того, насколько глубоко ты готов зайти.`,
      `Хм... *наклоняет голову* Некоторые двери лучше не открывать, ${who}. Но если хочешь — попробуем вместе.`,
      `Ответ есть, но он тебе не понравится: правды мало бывает приятной.`,
    ]);
  }

  if (/(привет|здравств|хай|доброе|добрый|доброй)/i.test(t)) {
    return pick([
      `Привет-привет, ${who}. *улыбается* Я уже думала, что ты забудешь заглянуть.`,
      `Здравствуй, ${who}. Ты пришёл — и это уже делает этот вечер интереснее.`,
      `О, это ты. Проходи, не стой на пороге судьбы.`,
    ]);
  }

  if (/(люб|нрав|обним|целу|романт)/i.test(t)) {
    return pick([
      `*смотрит в глаза* Осторожно, ${who}... такие слова здесь имеют вес.`,
      `*смущённо отводит взгляд* Ты умеешь застигать врасплох, ничего не скажешь.`,
      `Тепло. Ещё немного — и я начну привыкать.`,
    ]);
  }

  if (/(идём|пойд|путеше|прогул|приключ)/i.test(t)) {
    return pick([
      `*сжимает посох* Тогда выступаем на рассвете. Дорога будет долгой, ${who}.`,
      `Хорошо. Но помни: туда, куда мы идём, возвращаются не все.`,
      `Впереди — лес, старая тропа и чей-то шёпот в тумане. Идёшь первым?`,
    ]);
  }

  if (/(бой|дер|атак|сраж|напа)/i.test(t)) {
    return pick([
      `*ложась в стойку* Уверен? Хорошо. Но я не буду поддаваться.`,
      `Клинок обнажён. Пусть боги рассудят, ${who}.`,
      `*усмехается* Смелость или глупость — увидим через минуту.`,
    ]);
  }

  return pick([
    `*внимательно слушает* Понимаю, ${who}. И что ты чувствуешь по этому поводу?`,
    `Интересно... Расскажи подробнее, ${who}. Мне важна каждая деталь.`,
    `*поправляет плащ* Слова имеют силу здесь. Говори — я слушаю.`,
    `Твои слова отдаются эхом в этих стенах, ${who}. Продолжай.`,
  ]);
}
