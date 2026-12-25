import type { Character, Chat, Lorebook, Message, Persona } from './types';

export interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
}

export interface FavoriteRow {
  user_id: string;
  character_id: string;
}

interface LocalDb {
  users: StoredUser[];
  session: { userId: string } | null;
  characters: Character[];
  lorebooks: Lorebook[];
  personas: Persona[];
  chats: Chat[];
  messages: Message[];
  favorites: FavoriteRow[];
}

const DB_KEY = 'neonrole-db-v1';

function emptyDb(): LocalDb {
  return {
    users: [],
    session: null,
    characters: [],
    lorebooks: [],
    personas: [],
    chats: [],
    messages: [],
    favorites: [],
  };
}

export function readDb(): LocalDb {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return emptyDb();
    const parsed = JSON.parse(raw) as Partial<LocalDb>;
    return { ...emptyDb(), ...parsed };
  } catch {
    return emptyDb();
  }
}

export function writeDb(db: LocalDb): void {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // storage unavailable — данные просто не сохранятся между перезагрузками
  }
}

export function currentUserId(): string | null {
  return readDb().session?.userId ?? null;
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
