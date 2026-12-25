import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Send, UserCog, Bot, User, SlidersHorizontal, AlertCircle } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { Modal } from '@/components/Modal';
import { AiSettingsModal } from '@/components/AiSettingsModal';
import { bumpMessageCount, deleteChat, fetchMessages, getOrCreateChat, insertMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { generateReply } from '@/lib/replyEngine';
import { generateAiReply, matchingLoreEntries, type HistoryMessage } from '@/lib/aiClient';
import { loadAiSettings, saveAiSettings, type AiSettings } from '@/lib/aiSettings';
import type { Character, Lorebook, Message, Persona } from '@/lib/types';

interface ChatPageProps {
  character: Character;
  lorebooks: Lorebook[];
  personas: Persona[];
  onBack: () => void;
  onChatsChanged: () => void;
}

export function ChatPage({ character, lorebooks, personas, onBack, onChatsChanged }: ChatPageProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiSettings, setAiSettings] = useState<AiSettings>(() => loadAiSettings());
  const [aiError, setAiError] = useState<string | null>(null);
  const [activePersona, setActivePersona] = useState<Persona | null>(personas[0] ?? null);
  const chatIdRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const lorebook = lorebooks.find((l) => l.id === character.lorebook_id) ?? null;

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getOrCreateChat(character.id)
      .then(async (chat) => {
        chatIdRef.current = chat.id;
        const msgs = await fetchMessages(chat.id);
        setMessages(msgs);
      })
      .catch(() => chatIdRef.current = null)
      .finally(() => setLoading(false));
  }, [character.id, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    if (!user || !chatIdRef.current) {
      setSettingsOpen(true);
      return;
    }
    setInput('');
    setBusy(true);
    try {
      const userMsg = await insertMessage(chatIdRef.current, 'user', text);
      setMessages((m) => [...m, userMsg]);
      void bumpMessageCount(character.id).catch(() => undefined);

      const personaContext = {
        characterName: character.name,
        greeting: character.greeting,
        personality: character.personality,
        personaName: activePersona?.name,
        personaDescription: activePersona?.description,
      };

      let replyText: string;
      if (aiSettings.apiKey) {
        try {
          const history: HistoryMessage[] = [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          }));
          const matchedLore = matchingLoreEntries(text, lorebook?.entries ?? []);
          replyText = await generateAiReply(aiSettings, history, {
            ...personaContext,
            lorebookEntries: matchedLore,
          });
          setAiError(null);
        } catch (err) {
          const detail = err instanceof Error && err.message ? err.message : String(err);
          setAiError(`Не удалось получить ответ от ИИ. ${detail} Проверьте Base URL, ключ и модель в настройках ИИ.`);
          replyText = generateReply(text, {
            ...personaContext,
            lorebookEntries: lorebook?.entries ?? [],
          });
        }
      } else {
        replyText = generateReply(text, {
          ...personaContext,
          lorebookEntries: lorebook?.entries ?? [],
        });
        await new Promise((r) => setTimeout(r, 700 + Math.random() * 900));
      }
      const botMsg = await insertMessage(chatIdRef.current, 'assistant', replyText);
      setMessages((m) => [...m, botMsg]);
      onChatsChanged();
    } finally {
      setBusy(false);
    }
  };

  const resetChat = async () => {
    if (!user) return;
    const chatId = chatIdRef.current;
    if (chatId && confirm('Сбросить диалог? Вся история будет удалена.')) {
      await deleteChat(chatId);
      chatIdRef.current = null;
      setMessages([]);
      const chat = await getOrCreateChat(character.id);
      chatIdRef.current = chat.id;
      onChatsChanged();
    }
  };

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col animate-fade-in lg:h-[calc(100vh-6rem)]">
      <div className="card mb-4 flex items-center gap-3 p-3">
        <button onClick={onBack} className="btn-ghost !p-2.5" aria-label="Назад">
          <ArrowLeft size={16} />
        </button>
        {character.avatar_url ? (
          <Avatar url={character.avatar_url} name={character.name} className="h-10 w-10 rounded-full border border-accent/40" />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-glow to-accent font-display font-bold text-white">
            {character.name[0]}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display font-semibold text-white">{character.name}</h2>
          <p className="truncate text-xs text-slate-400">{activePersona ? `Вы: ${activePersona.name}` : 'Персона не выбрана'}</p>
        </div>
        <button onClick={() => setAiOpen(true)} className="btn-ghost !p-2.5" aria-label="Настройки ИИ">
          <SlidersHorizontal size={16} />
        </button>
        <button onClick={() => setSettingsOpen(true)} className="btn-ghost !p-2.5" aria-label="Настройки персоны">
          <UserCog size={16} />
        </button>
        <button onClick={() => void resetChat()} className="btn-ghost !p-2.5 hover:!border-red-500/40 hover:!text-red-300" aria-label="Сбросить диалог">
          <RotateCcw size={16} />
        </button>
      </div>

      <div className="card flex-1 space-y-4 overflow-y-auto scrollbar-thin p-4 sm:p-6">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">Загрузка...</div>
        ) : messages.length === 0 ? (
          <>
            <div className="flex gap-3 animate-fade-up">
              <div className="flex flex-col items-center">
                <Avatar
                  url={character.avatar_url}
                  name={character.name}
                  className="h-9 w-9 rounded-full border border-accent/40"
                />
              </div>
              <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-accent/20 bg-gradient-to-br from-violet-glow/15 to-accent/10 px-4 py-3 text-sm leading-relaxed text-slate-100 sm:max-w-[70%]">
                {character.greeting}
              </div>
            </div>
            {!user && (
              <p className="pt-2 text-center text-xs text-slate-500">
                Войдите, чтобы сохранить переписку и продолжить историю.
              </p>
            )}
          </>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex gap-3 animate-fade-up ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="flex flex-col items-center">
                {m.role === 'assistant' ? (
                  <Avatar
                    url={character.avatar_url}
                    name={character.name}
                    className="h-9 w-9 rounded-full border border-accent/40"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-night-600 text-slate-300"><User size={16} /></span>
                )}
              </div>
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[70%] ${
                  m.role === 'user'
                    ? 'rounded-tr-md bg-gradient-to-br from-violet-glow/30 to-accent/20 text-white'
                    : 'rounded-tl-md border border-accent/20 bg-gradient-to-br from-violet-glow/15 to-accent/10 text-slate-100'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))
        )}
        {busy && (
          <div className="flex gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-glow to-accent text-white"><Bot size={16} /></span>
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-accent/20 bg-night-700/60 px-4 py-4">
              <span className="typing-dot h-2 w-2 rounded-full bg-accent-soft" />
              <span className="typing-dot h-2 w-2 rounded-full bg-accent-soft" />
              <span className="typing-dot h-2 w-2 rounded-full bg-accent-soft" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {aiError && (
        <p className="mt-3 flex animate-fade-in items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          <AlertCircle size={14} className="shrink-0" /> {aiError}
        </p>
      )}

      <form
        className="mt-4 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          className="input flex-1"
          placeholder={user ? `Ответить ${character.name}...` : 'Войдите, чтобы писать...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!user}
        />
        <button type="submit" disabled={!user || busy || !input.trim()} className="btn-primary !px-4" aria-label="Отправить">
          <Send size={16} />
        </button>
      </form>

      <AiSettingsModal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        settings={aiSettings}
        onSave={(s) => {
          setAiSettings(s);
          saveAiSettings(s);
          setAiError(null);
        }}
      />

      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Настройки персоны">
        <div className="space-y-3">
          {personas.length === 0 ? (
            <p className="text-sm text-slate-400">
              У вас пока нет персон. Создайте свою первую персону в разделе «Персоны» — она определит, как персонаж будет к вам обращаться.
            </p>
          ) : (
            personas.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setActivePersona(p);
                  setSettingsOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 active:scale-[0.98] ${
                  activePersona?.id === p.id
                    ? 'border-accent/60 bg-accent/10'
                    : 'border-white/10 bg-white/5 hover:border-accent/30'
                }`}
              >
                {p.avatar_url ? (
                  <img src={p.avatar_url} alt={p.name} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-glow to-accent font-display font-bold text-white">
                    {p.name[0]}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{p.name}</p>
                  <p className="truncate text-xs text-slate-400">{p.description || 'Без описания'}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
