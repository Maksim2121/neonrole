import { useState } from 'react';
import { LogIn, Mail, Lock, Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import { useAuth } from '@/lib/auth';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Введите email и пароль.');
      return;
    }
    setBusy(true);
    const err = mode === 'signin' ? await signIn(email.trim(), password) : await signUp(email.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={mode === 'signin' ? 'Вход' : 'Регистрация'}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-400">
            <Mail size={14} /> Email
          </span>
          <input
            type="email"
            className="input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-400">
            <Lock size={14} /> Пароль
          </span>
          <input
            type="password"
            className="input"
            placeholder="Минимум 6 символов"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          />
        </label>

        {error && (
          <p className="animate-fade-in rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Подождите...' : mode === 'signin' ? 'Войти' : 'Создать аккаунт'}
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError(null);
          }}
          className="flex w-full items-center justify-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-accent-soft"
        >
          <Sparkles size={12} />
          {mode === 'signin' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
        </button>
      </form>
    </Modal>
  );
}

export function SignInButton({ onClick, className = 'btn-ghost' }: { onClick: () => void; className?: string }) {
  return (
    <button onClick={onClick} className={className}>
      <LogIn size={16} />
      <span className="hidden sm:inline">Войти</span>
    </button>
  );
}
