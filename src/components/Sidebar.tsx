import { Home, MessagesSquare, UserPlus, Drama, BookOpen, Heart, LogOut, LogIn, X, Swords } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import type { Page } from '@/lib/nav';

const items: { id: Page; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Главная', icon: Home },
  { id: 'chats', label: 'Мои чаты', icon: MessagesSquare },
  { id: 'create', label: 'Создать персонажа', icon: UserPlus },
  { id: 'personas', label: 'Персоны', icon: Drama },
  { id: 'lorebooks', label: 'Лорбуки', icon: BookOpen },
  { id: 'favorites', label: 'Избранное', icon: Heart },
];

interface SidebarProps {
  page: Page;
  onNavigate: (p: Page) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAuth: () => void;
}

export function Sidebar({ page, onNavigate, mobileOpen, onCloseMobile, onOpenAuth }: SidebarProps) {
  const { user, signOut } = useAuth();

  const nav = (p: Page) => {
    onNavigate(p);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-30 animate-fade-in bg-black/60 backdrop-blur-sm lg:hidden" onClick={onCloseMobile} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-night-900/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <button onClick={() => nav('home')} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-glow to-accent shadow-[0_0_18px_rgba(217,70,239,0.45)]">
              <Swords size={18} className="text-white" />
            </span>
            <span className="font-display text-lg font-bold tracking-wide text-white">
              NEON<span className="text-accent-soft">ROLE</span>
            </span>
          </button>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Закрыть меню"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin p-3">
          {items.map(({ id, label, icon: Icon }) => {
            const active = page === id;
            return (
              <button
                key={id}
                onClick={() => nav(id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-violet-glow/25 to-accent/15 text-white shadow-[inset_2px_0_0_0_#d946ef]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={18} className={active ? 'text-accent-soft' : 'text-slate-500 group-hover:text-accent-soft'} />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-glow to-accent text-xs font-bold text-white">
                  {user.email?.[0]?.toUpperCase() ?? 'U'}
                </span>
                <span className="truncate text-xs text-slate-300">{user.email}</span>
              </div>
              <button
                onClick={() => void signOut()}
                className="btn-ghost w-full text-xs text-slate-400 hover:text-white"
              >
                <LogOut size={14} /> Выйти
              </button>
            </div>
          ) : (
            <button onClick={onOpenAuth} className="btn-primary w-full">
              <LogIn size={16} /> Войти
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
