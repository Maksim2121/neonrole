import { useState, type FormEvent } from 'react';
import { Drama, Plus, Trash2, Loader2 } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { deletePersona, upsertPersona } from '@/lib/api';
import type { Persona } from '@/lib/types';

interface PersonasPageProps {
  personas: Persona[];
  onChanged: () => void;
}

export function PersonasPage({ personas, onChanged }: PersonasPageProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Дайте персоне имя.');
      return;
    }
    setBusy(true);
    try {
      await upsertPersona({ name: name.trim(), description: description.trim(), avatar_url: avatarUrl.trim() });
      setName('');
      setDescription('');
      setAvatarUrl('');
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить персону.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (confirm('Удалить эту персону?')) {
      await deletePersona(id);
      onChanged();
    }
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-up space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
          <Drama className="text-accent-soft" /> Персоны
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Ваше альтер-эго в ролевых мирах: имя, характер и то, как персонажи будут к вам обращаться.
        </p>
      </div>

      <form onSubmit={submit} className="card space-y-4 p-6">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Имя *</span>
          <input className="input" placeholder="Алекс" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Описание</span>
          <textarea
            className="input min-h-[80px] resize-y"
            placeholder="Кто вы в этих историях? Характер, привычки, тайны..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">Ссылка на аватарку</span>
          <input className="input" placeholder="https://..." value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
        </label>
        {error && (
          <p className="animate-fade-in rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          {busy ? 'Сохраняем...' : 'Сохранить персону'}
        </button>
      </form>

      <div className="space-y-3">
        {personas.length === 0 ? (
          <p className="card p-8 text-center text-sm text-slate-400">Персон пока нет. Создайте первого героя выше.</p>
        ) : (
          personas.map((p) => (
            <div key={p.id} className="card flex items-center gap-4 p-4">
              <Avatar url={p.avatar_url} name={p.name} className="h-12 w-12 rounded-full border border-accent/40" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-semibold text-white">{p.name}</p>
                <p className="truncate text-xs text-slate-400">{p.description || 'Без описания'}</p>
              </div>
              <button onClick={() => void remove(p.id)} className="btn-ghost !p-2.5 hover:!border-red-500/40 hover:!text-red-300" aria-label="Удалить">
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
