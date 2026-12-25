import { useState, type FormEvent } from 'react';
import { BookOpen, Plus, Trash2, Loader2, KeyRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Lorebook } from '@/lib/types';

interface LorebooksPageProps {
  lorebooks: Lorebook[];
  onChanged: () => void;
}

interface EntryDraft {
  key: string;
  content: string;
}

export function LorebooksPage({ lorebooks, onChanged }: LorebooksPageProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [entries, setEntries] = useState<EntryDraft[]>([{ key: '', content: '' }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Дайте лорбуку название.');
      return;
    }
    setBusy(true);
    try {
      const clean = entries
        .filter((en) => en.key.trim() && en.content.trim())
        .map((en) => ({ keys: en.key.split(',').map((k) => k.trim()).filter(Boolean), content: en.content.trim() }));
      const { error: dbError } = await supabase.from('lorebooks').insert({
        title: title.trim(),
        description: description.trim(),
        entries: clean,
      });
      if (dbError) throw dbError;
      setTitle('');
      setDescription('');
      setEntries([{ key: '', content: '' }]);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать лорбук.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-up space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
          <BookOpen className="text-accent-soft" /> Лорбуки
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Базы знаний вашего мира: персонажи подхватят факты, когда вы упомяните ключевые слова.
        </p>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-6">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Название *</span>
          <input className="input" placeholder="Мир Тёмных Земель" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Описание</span>
          <input className="input" placeholder="О чём этот мир?" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>

        <div>
          <span className="mb-2 block text-xs font-medium text-slate-400">Записи (ключевые слова + факт)</span>
          <div className="space-y-2.5">
            {entries.map((en, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="input flex-1"
                  placeholder="Ключи: Гильдия, Странники"
                  value={en.key}
                  onChange={(e) => setEntries((prev) => prev.map((p, idx) => (idx === i ? { ...p, key: e.target.value } : p)))}
                />
                <input
                  className="input flex-[2]"
                  placeholder="Что об этом известно?"
                  value={en.content}
                  onChange={(e) => setEntries((prev) => prev.map((p, idx) => (idx === i ? { ...p, content: e.target.value } : p)))}
                />
                <button
                  type="button"
                  onClick={() => setEntries((prev) => prev.filter((_, idx) => idx !== i))}
                  className="btn-ghost !p-2.5 hover:!border-red-500/40 hover:!text-red-300"
                  aria-label="Удалить запись"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setEntries((prev) => [...prev, { key: '', content: '' }])}
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-accent-soft transition-opacity hover:opacity-80"
          >
            <Plus size={13} /> Добавить запись
          </button>
        </div>

        {error && (
          <p className="animate-fade-in rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          {busy ? 'Сохраняем...' : 'Создать лорбук'}
        </button>
      </form>

      <div className="space-y-3">
        {lorebooks.map((l) => (
          <div key={l.id} className="card p-5">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-glow/30 to-accent/20 text-accent-soft">
                <BookOpen size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-semibold text-white">{l.title}</p>
                <p className="truncate text-xs text-slate-400">{l.description || 'Без описания'}</p>
              </div>
              <span className="tag-chip shrink-0">
                <KeyRound size={10} className="mr-1" />
                {l.entries.length} записей
              </span>
            </div>
            {l.entries.length > 0 && (
              <ul className="mt-3 space-y-1.5 border-t border-white/5 pt-3">
                {l.entries.slice(0, 4).map((en, i) => (
                  <li key={i} className="truncate text-xs text-slate-400">
                    <span className="text-accent-soft">{en.keys.join(', ')}</span> — {en.content}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
