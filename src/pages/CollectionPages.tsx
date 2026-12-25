import { Heart, MessagesSquare, Sparkles } from 'lucide-react';
import { CharacterCard } from '@/components/CharacterCard';
import { Avatar } from '@/components/Avatar';
import type { Character, Chat } from '@/lib/types';

interface FavoritesPageProps {
  characters: Character[];
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  onOpenCharacter: (c: Character) => void;
}

export function FavoritesPage({ characters, favorites, onToggleFavorite, onOpenCharacter }: FavoritesPageProps) {
  const favChars = characters.filter((c) => favorites.has(c.id));
  return (
    <div className="animate-fade-up">
      <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
        <Heart className="text-accent-soft" fill="currentColor" /> Избранное
      </h1>
      <p className="mb-6 mt-1.5 text-sm text-slate-400">Персонажи, которые покорили вас.</p>
      {favChars.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <Sparkles size={32} className="text-accent/60" />
          <p className="text-sm text-slate-400">Пока пусто. Нажмите сердечко на карточке персонажа.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {favChars.map((c, i) => (
            <CharacterCard
              key={c.id}
              index={i}
              character={c}
              favorite
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpenCharacter}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface MyChatsPageProps {
  chats: Chat[];
  loading: boolean;
  onOpenChat: (c: Chat) => void;
}

export function MyChatsPage({ chats, loading, onOpenChat }: MyChatsPageProps) {
  return (
    <div className="animate-fade-up">
      <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
        <MessagesSquare className="text-accent-soft" /> Мои чаты
      </h1>
      <p className="mb-6 mt-1.5 text-sm text-slate-400">Все ваши истории в одном месте.</p>
      {loading ? (
        <div className="card h-24 animate-pulse bg-night-700/50" />
      ) : chats.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 p-12 text-center">
          <MessagesSquare size={32} className="text-accent/60" />
          <p className="text-sm text-slate-400">Диалогов ещё нет. Откройте любого персонажа на главной.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {chats.map((chat, i) => {
            const ch = chat.character;
            if (!ch) return null;
            return (
              <button
                key={chat.id}
                onClick={() => onOpenChat(chat)}
                style={{ animationDelay: `${Math.min(i * 50, 300)}ms` }}
                className="card group flex animate-fade-up items-center gap-4 p-4 text-left hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_8px_30px_rgba(217,70,239,0.15)]"
              >
                <Avatar url={ch.avatar_url} name={ch.name} className="h-12 w-12 rounded-full border border-accent/40" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-semibold text-white">{ch.name}</p>
                  <p className="truncate text-xs text-slate-400">{new Date(chat.created_at).toLocaleDateString('ru-RU')}</p>
                </div>
                <span className="text-slate-500 transition-colors group-hover:text-accent-soft">→</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
