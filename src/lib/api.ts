import { supabase } from './supabase';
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
  const { data, error } = await supabase
    .from('characters')
    .select('*')
    .order('message_count', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Character[];
}

export async function fetchLorebooks(): Promise<Lorebook[]> {
  const { data, error } = await supabase.from('lorebooks').select('*').order('created_at');
  if (error) throw error;
  return (data ?? []) as Lorebook[];
}

export async function createCharacter(input: NewCharacterInput): Promise<Character> {
  const { data, error } = await supabase
    .from('characters')
    .insert({
      name: input.name,
      avatar_url: input.avatar_url,
      greeting: input.greeting,
      personality: input.personality,
      tags: input.tags,
      lorebook_id: input.lorebook_id,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Character;
}

export async function fetchPersonas(): Promise<Persona[]> {
  const { data, error } = await supabase.from('personas').select('*').order('created_at');
  if (error) throw error;
  return (data ?? []) as Persona[];
}

export async function upsertPersona(p: Partial<Persona>): Promise<Persona> {
  const { data, error } = await supabase.from('personas').upsert(p).select().single();
  if (error) throw error;
  return data as Persona;
}

export async function deletePersona(id: string): Promise<void> {
  const { error } = await supabase.from('personas').delete().eq('id', id);
  if (error) throw error;
}

export async function getOrCreateChat(characterId: string): Promise<Chat> {
  const { data: existing, error: findError } = await supabase
    .from('chats')
    .select('*')
    .eq('character_id', characterId)
    .maybeSingle();
  if (findError) throw findError;
  if (existing) return existing as Chat;

  const { data: created, error: insertError } = await supabase
    .from('chats')
    .insert({ character_id: characterId })
    .select()
    .single();
  if (insertError) throw insertError;
  return created as Chat;
}

export async function fetchMessages(chatId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at');
  if (error) throw error;
  return (data ?? []) as Message[];
}

export async function insertMessage(chatId: string, role: Message['role'], content: string): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert({ chat_id: chatId, role, content })
    .select()
    .single();
  if (error) throw error;
  return data as Message;
}

export async function deleteChat(chatId: string): Promise<void> {
  const { error } = await supabase.from('chats').delete().eq('id', chatId);
  if (error) throw error;
}

export async function fetchMyChats(): Promise<Chat[]> {
  const { data, error } = await supabase
    .from('chats')
    .select('*, character:characters(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Chat[];
}

export async function fetchFavorites(): Promise<string[]> {
  const { data, error } = await supabase.from('favorites').select('character_id');
  if (error) throw error;
  return (data ?? []).map((r) => r.character_id as string);
}

export async function addFavorite(characterId: string): Promise<void> {
  const { error } = await supabase.from('favorites').insert({ character_id: characterId });
  if (error) throw error;
}

export async function removeFavorite(characterId: string): Promise<void> {
  const { error } = await supabase.from('favorites').delete().eq('character_id', characterId);
  if (error) throw error;
}

export async function bumpMessageCount(characterId: string): Promise<void> {
  const { error } = await supabase.rpc('increment_character_messages', {
    p_character_id: characterId,
  });
  if (error) throw error;
}
