import { Heart, MessageCircle } from 'lucide-react';
import { Avatar } from './Avatar';
import type { Character } from '@/lib/types';

interface CharacterCardProps {
  character: Character;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpen: (c: Character) => void;
  index?: number;
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function CharacterCard({ character, favorite, onToggleFavorite, onOpen, index = 0 }: CharacterCardProps) {
  return (
    <div
      className="card group animate-fade-up cursor-pointer overflow-hidden hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_8px_40px_rgba(217,70,239,0.2)]"
      style={{ animationDelay: `${Math.min(index * 60, 400)}ms` }}
      onClick={() => onOpen(character)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onOpen(character)}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {character.avatar_url ? (
          <Avatar
            url={character.avatar_url}
            name={character.name}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-glow/30 to-accent/30 font-display text-4xl font-bold text-white">
            {character.name[0]}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-night-950/90 via-night-950/20 to-transparent" />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(character.id);
          }}
          aria-label={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          className={`absolute right-3 top-3 rounded-full p-2 backdrop-blur-md transition-all duration-200 active:scale-90 ${
            favorite
              ? 'bg-accent/90 text-white shadow-[0_0_16px_rgba(217,70,239,0.6)]'
              : 'bg-black/40 text-slate-300 opacity-0 hover:bg-black/60 hover:text-white group-hover:opacity-100'
          }`}
        >
          <Heart size={15} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
          <h3 className="truncate font-display text-lg font-semibold text-white drop-shadow">{character.name}</h3>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-sm">
            <MessageCircle size={11} />
            {formatCount(character.message_count)}
          </span>
        </div>
      </div>
      <div className="p-4">
        <p className="mb-3 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-slate-400">
          {character.personality || character.greeting}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {character.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
