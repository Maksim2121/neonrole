import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { readDb, writeDb, currentUserId, newId, type StoredUser } from './localDb';

export interface LocalUser {
  id: string;
  email: string;
}

interface AuthState {
  session: { userId: string } | null;
  user: LocalUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

function hashPassword(password: string): string {
  let hash = 5381;
  for (let i = 0; i < password.length; i++) hash = ((hash << 5) + hash + password.charCodeAt(i)) >>> 0;
  return `h${hash.toString(16)}-${password.length}`;
}

function findUser(db: ReturnType<typeof readDb>, userId: string | null | undefined): StoredUser | null {
  if (!userId) return null;
  return db.users.find((u) => u.id === userId) ?? null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<{ userId: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSession(readDb().session);
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return 'Аккаунт с таким email не найден.';
    if (user.passwordHash !== hashPassword(password)) return 'Неверный пароль.';
    db.session = { userId: user.id };
    writeDb(db);
    setSession(db.session);
    return null;
  };

  const signUp = async (email: string, password: string): Promise<string | null> => {
    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return 'Аккаунт с таким email уже зарегистрирован.';
    }
    const user: StoredUser = { id: newId(), email: email.trim(), passwordHash: hashPassword(password) };
    db.users.push(user);
    db.session = { userId: user.id };
    writeDb(db);
    setSession(db.session);
    return null;
  };

  const signOut = async () => {
    const db = readDb();
    db.session = null;
    writeDb(db);
    setSession(null);
  };

  const db = readDb();
  const storedUser = findUser(db, session?.userId);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: storedUser ? { id: storedUser.id, email: storedUser.email } : null,
        loading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export { currentUserId };
