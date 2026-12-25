import { currentUserId, newId, readDb, writeDb } from './localDb';
import type { Character, Chat, Lorebook, Message, Persona } from './types';

export interface NewCharacterInput {
  name: string;
  avatar_url: string;
  greeting: string;
  personality: string;
  tags: string[];
  lorebook_id: string | null;
}

export async function fetchCharacters(): Promise<Character[]> {
  const db = readDb();
  return db.characters.filter((c) => !c.user_id || c.user_id === currentUserId());
}

export async function fetchLorebooks(): Promise<Lorebook[]> {
  const userId = currentUserId();
  if (!userId) return [];
  return readDb().lorebooks.filter((l) => l.user_id === userId);
}

export async function createCharacter(input: NewCharacterInput): Promise<Character> {
  const db = readDb();
  const character: Character = {
    id: newId(),
    user_id: currentUserId(),
    name: input.name,
    avatar_url: input.avatar_url,
    greeting: input.greeting,
    personality: input.personality,
    tags: input.tags,
    lorebook_id: input.lorebook_id,
    message_count: 0,
    created_at: new Date().toISOString(),
  };
  db.characters.push(character);
  writeDb(db);
  return character;
}

export async function fetchPersonas(): Promise<Persona[]> {
  const userId = currentUserId();
  if (!userId) return [];
  return readDb().personas.filter((p) => p.user_id === userId);
}

export async function upsertPersona(p: Partial<Persona>): Promise<Persona> {
  const db = readDb();
  const userId = currentUserId();
  if (!userId) throw new Error('Требуется вход в аккаунт.');
  if (p.id) {
    const existing = db.personas.find((x) => x.id === p.id);
    if (existing) {
      existing.name = p.name ?? existing.name;
      existing.description = p.description ?? existing.description;
      existing.avatar_url = p.avatar_url ?? existing.avatar_url;
      writeDb(db);
      return existing;
    }
  }
  const persona: Persona = {
    id: newId(),
    user_id: userId,
    name: p.name ?? 'Без имени',
    description: p.description ?? '',
    avatar_url: p.avatar_url ?? '',
  };
  db.personas.push(persona);
  writeDb(db);
  return persona;
}

export async function deletePersona(id: string): Promise<void> {
  const db = readDb();
  db.personas = db.personas.filter((p) => p.id !== id);
  writeDb(db);
}

export async function getOrCreateChat(characterId: string): Promise<Chat> {
  const db = readDb();
  const userId = currentUserId();
  if (!userId) throw new Error('Требуется вход в аккаунт.');
  const existing = db.chats.find((c) => c.user_id === userId && c.character_id === characterId);
  if (existing) return existing;
  const chat: Chat = {
    id: newId(),
    user_id: userId,
    character_id: characterId,
    created_at: new Date().toISOString(),
  };
  db.chats.push(chat);
  writeDb(db);
  return chat;
}

export async function fetchMessages(chatId: string): Promise<Message[]> {
  return readDb()
    .messages.filter((m) => m.chat_id === chatId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function insertMessage(chatId: string, role: Message['role'], content: string): Promise<Message> {
  const db = readDb();
  const message: Message = {
    id: newId(),
    chat_id: chatId,
    role,
    content,
    created_at: new Date().toISOString(),
  };
  db.messages.push(message);
  const chat = db.chats.find((c) => c.id === chatId);
  if (chat) {
    const character = db.characters.find((c) => c.id === chat.character_id);
    if (character) character.message_count += 1;
  }
  writeDb(db);
  return message;
}

export async function deleteChat(chatId: string): Promise<void> {
  const db = readDb();
  db.chats = db.chats.filter((c) => c.id !== chatId);
  db.messages = db.messages.filter((m) => m.chat_id !== chatId);
  writeDb(db);
}

export async function fetchMyChats(): Promise<Chat[]> {
  const userId = currentUserId();
  if (!userId) return [];
  const db = readDb();
  return db.chats
    .filter((c) => c.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((c) => ({ ...c, character: db.characters.find((ch) => ch.id === c.character_id) }));
}

export async function fetchFavorites(): Promise<string[]> {
  const userId = currentUserId();
  if (!userId) return [];
  return readDb()
    .favorites.filter((f) => f.user_id === userId)
    .map((f) => f.character_id);
}

export async function addFavorite(characterId: string): Promise<void> {
  const db = readDb();
  const userId = currentUserId();
  if (!userId) throw new Error('Требуется вход в аккаунт.');
  if (!db.favorites.some((f) => f.user_id === userId && f.character_id === characterId)) {
    db.favorites.push({ user_id: userId, character_id: characterId });
    writeDb(db);
  }
}

export async function removeFavorite(characterId: string): Promise<void> {
  const db = readDb();
  const userId = currentUserId();
  if (!userId) return;
  db.favorites = db.favorites.filter((f) => !(f.user_id === userId && f.character_id === characterId));
  writeDb(db);
}

export async function bumpMessageCount(_characterId: string): Promise<void> {
  // message_count обновляется в insertMessage локально
}

export async function createLorebook(input: { title: string; description: string; entries: Lorebook['entries'] }): Promise<Lorebook> {
  const db = readDb();
  const userId = currentUserId();
  if (!userId) throw new Error('Требуется вход в аккаунт.');
  const lorebook: Lorebook = {
    id: newId(),
    user_id: userId,
    title: input.title,
    description: input.description,
    entries: input.entries,
    created_at: new Date().toISOString(),
  };
  db.lorebooks.push(lorebook);
  writeDb(db);
  return lorebook;
}
