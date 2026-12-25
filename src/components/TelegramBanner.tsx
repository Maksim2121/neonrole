import { Send } from 'lucide-react';

export function TelegramBanner() {
  return (
    <a
      href="https://t.me/neonrole_bot"
      target="_blank"
      rel="noreferrer"
      className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-r from-violet-glow/20 via-night-700 to-accent/15 p-4 transition-all duration-300 hover:border-accent/50 hover:shadow-[0_0_30px_rgba(217,70,239,0.25)] sm:p-5"
    >
      <div className="absolute -right-8 -top-10 h-32 w-32 animate-pulse-slow rounded-full bg-accent/20 blur-2xl" />
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/30 transition-transform duration-300 group-hover:scale-110">
        <Send size={20} />
      </span>
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold text-white sm:text-base">
          Наш Telegram-бот уже в деле
        </p>
        <p className="truncate text-xs text-slate-400 sm:text-sm">
          Быстрые переписки с персонажами прямо в мессенджере — без лишних вкладок
        </p>
      </div>
      <span className="ml-auto hidden shrink-0 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-semibold text-accent-soft transition-colors group-hover:bg-accent/25 sm:inline-block">
        Открыть
      </span>
    </a>
  );
}
