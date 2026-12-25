export type ChatRole = 'user' | 'assistant';

export interface Lorebook {
  id: string;
  user_id: string | null;
  title: string;
  description: string;
  entries: LorebookEntry[];
  created_at: string;
}

export interface LorebookEntry {
  keys: string[];
  content: string;
}

export interface Character {
  id: string;
  user_id: string | null;
  name: string;
  avatar_url: string;
  greeting: string;
  personality: string;
  tags: string[];
  lorebook_id: string | null;
  message_count: number;
  created_at: string;
}

export interface Persona {
  id: string;
  user_id: string;
  name: string;
  description: string;
  avatar_url: string;
}

export interface Chat {
  id: string;
  user_id: string;
  character_id: string;
  created_at: string;
  character?: Character;
}

export interface Message {
  id: string;
  chat_id: string;
  role: ChatRole;
  content: string;
  created_at: string;
}

export const ALL_TAGS = [
  'Фэнтези',
  'Аниме',
  'RPG',
  'Романтика',
  'Приключения',
  'Сценарий',
  'Реалистичный',
] as const;
