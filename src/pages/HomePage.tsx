import { Search, Sparkles } from 'lucide-react';
import { CharacterCard } from '@/components/CharacterCard';
import { TelegramBanner } from '@/components/TelegramBanner';
import type { Character } from '@/lib/types';
import { ALL_TAGS } from '@/lib/types';

interface HomePageProps {
  characters: Character[];
  loading: boolean;
  favorites: Set<string>;
  query: string;
  onQueryChange: (q: string) => void;
  activeTag: string | null;
  onTagChange: (t: string | null) => void;
  onToggleFavorite: (id: string) => void;
  onOpenCharacter: (c: Character) => void;
}

export function HomePage(props: HomePageProps) {
  const filtered = props.characters.filter((c) => {
    const q = props.query.trim().toLowerCase();
    const matchQuery =
      !q || c.name.toLowerCase().includes(q) || c.personality.toLowerCase().includes(q) || c.greeting.toLowerCase().includes(q);
    const matchTag = !props.activeTag || c.tags.includes(props.activeTag);
    return matchQuery && matchTag;
  });

  return (
    <div className="space-y-6">
      <TelegramBanner />

      <section className="animate-fade-up">
        <div className="mb-6 flex flex-col gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Выбери своего <span className="bg-gradient-to-r from-violet-glow to-accent-soft bg-clip-text text-transparent">персонажа</span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Тысячи историй ждут своего рассказчика. Начни диалог — и мир оживёт.
            </p>
          </div>
          <div className="relative">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input pl-11"
              placeholder="Поиск персонажа..."
              value={props.query}
              onChange={(e) => props.onQueryChange(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => props.onTagChange(null)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
                props.activeTag === null
                  ? 'bg-gradient-to-r from-violet-glow to-accent text-white shadow-[0_0_14px_rgba(217,70,239,0.4)]'
                  : 'border border-white/10 bg-white/5 text-slate-400 hover:border-accent/40 hover:text-white'
              }`}
            >
              Все
            </button>
            {ALL_TAGS.map((tag) => {
              const active = props.activeTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => props.onTagChange(active ? null : tag)}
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

        {props.loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card h-72 animate-pulse bg-night-700/50" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 p-12 text-center">
            <Sparkles size={32} className="text-accent/60" />
            <p className="text-sm text-slate-400">
              Ничего не найдено. Попробуй другой запрос или создай своего персонажа.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c, i) => (
              <CharacterCard
                key={c.id}
                index={i}
                character={c}
                favorite={props.favorites.has(c.id)}
                onToggleFavorite={props.onToggleFavorite}
                onOpen={props.onOpenCharacter}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
