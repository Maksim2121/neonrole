import { useState, type FormEvent } from 'react';
import { UserPlus, Loader2, ImageIcon } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { createCharacter, type NewCharacterInput } from '@/lib/api';
import { ALL_TAGS } from '@/lib/types';
import type { Page } from '@/lib/nav';

interface CreateCharacterPageProps {
  lorebooks: { id: string; title: string }[];
  onCreated: () => void;
  onNavigate: (p: Page) => void;
}

export function CreateCharacterPage({ lorebooks, onCreated, onNavigate }: CreateCharacterPageProps) {
  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [greeting, setGreeting] = useState('');
  const [personality, setPersonality] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [lorebookId, setLorebookId] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Придумайте имя персонажа.');
      return;
    }
    setBusy(true);
    try {
      const payload: NewCharacterInput = {
        name: name.trim(),
        avatar_url: avatarUrl.trim(),
        greeting: greeting.trim() || 'Привет... расскажи мне свою историю.',
        personality: personality.trim(),
        tags,
        lorebook_id: lorebookId || null,
      };
      await createCharacter(payload);
      onCreated();
      onNavigate('home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать персонажа.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <div className="mb-6">
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
          <UserPlus className="text-accent-soft" /> Создать персонажа
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">Придумайте героя, дайте ему характер и мир — остальное он сделает сам.</p>
      </div>

      <form onSubmit={submit} className="card space-y-5 p-6">
        <div className="flex items-center gap-4">
          {avatarUrl.trim() ? (
            <Avatar url={avatarUrl.trim()} name={name || '?'} className="h-16 w-16 rounded-2xl border border-accent/40" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-white/15 bg-night-700 text-slate-500">
              <ImageIcon size={22} />
            </div>
          )}
          <label className="flex-1">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">Ссылка на аватарку</span>
            <input className="input" placeholder="https://..." value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Имя персонажа *</span>
          <input className="input" placeholder="Лира Найтвейл" value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Приветственное сообщение</span>
          <textarea
            className="input min-h-[90px] resize-y"
            placeholder="Первая реплика, с которой персонаж встретит игрока..."
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Описание характера</span>
          <textarea
            className="input min-h-[110px] resize-y"
            placeholder="Таинственная волшебница, говорит загадками, любит древние легенды..."
            value={personality}
            onChange={(e) => setPersonality(e.target.value)}
          />
        </label>

        <div>
          <span className="mb-2 block text-xs font-medium text-slate-400">Теги</span>
          <div className="flex flex-wrap gap-2">
            {ALL_TAGS.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
                    active
                      ? 'bg-gradient-to-r from-violet-glow to-accent text-white shadow-[0_0_14px_rgba(217,70,239,0.4)]'
                      : 'border border-white/10 bg-white/5 text-slate-400 hover:border-accent/40 hover:text-white'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Привязать лорбук</span>
          <select className="input" value={lorebookId} onChange={(e) => setLorebookId(e.target.value)}>
            <option value="">— Без лорбука —</option>
            {lorebooks.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </label>

        {error && (
          <p className="animate-fade-in rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
          {busy ? 'Создаём...' : 'Создать персонажа'}
        </button>
      </form>
    </div>
  );
}
