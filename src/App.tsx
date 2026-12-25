import { useCallback, useEffect, useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { AuthModal } from '@/components/AuthModal';
import { HomePage } from '@/pages/HomePage';
import { ChatPage } from '@/pages/ChatPage';
import { CreateCharacterPage } from '@/pages/CreateCharacterPage';
import { PersonasPage } from '@/pages/PersonasPage';
import { LorebooksPage } from '@/pages/LorebooksPage';
import { FavoritesPage, MyChatsPage } from '@/pages/CollectionPages';
import { AuthProvider, useAuth } from '@/lib/auth';
import { getStarterCharacters } from '@/lib/fallbackCharacters';
import {
  addFavorite,
  fetchCharacters,
  fetchFavorites,
  fetchLorebooks,
  fetchMyChats,
  fetchPersonas,
  removeFavorite,
} from '@/lib/api';
import type { Character, Chat, Lorebook, Persona } from '@/lib/types';
import type { Page } from '@/lib/nav';

interface AppData {
  characters: Character[];
  lorebooks: Lorebook[];
  personas: Persona[];
  chats: Chat[];
  favorites: Set<string>;
}

function Shell() {
  const { user, loading: authLoading } = useAuth();
  const [page, setPage] = useState<Page>('home');
  const [activeChatChar, setActiveChatChar] = useState<Character | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [data, setData] = useState<AppData>({
    characters: [],
    lorebooks: [],
    personas: [],
    chats: [],
    favorites: new Set<string>(),
  });
  const [loading, setLoading] = useState(true);

  const loadPublic = useCallback(async () => {
    try {
      const [characters, lorebooks] = await Promise.all([fetchCharacters(), fetchLorebooks()]);
      if (characters.length === 0) {
        setData((d) => ({ ...d, characters: getStarterCharacters(), lorebooks }));
      } else {
        setData((d) => ({ ...d, characters, lorebooks }));
      }
    } catch {
      setData((d) => ({
        ...d,
        characters: getStarterCharacters(),
        lorebooks: d.lorebooks.length > 0 ? d.lorebooks : [],
      }));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPrivate = useCallback(async () => {
    if (!user) {
      setData((d) => ({ ...d, personas: [], chats: [], favorites: new Set<string>() }));
      return;
    }
    const [personas, chats, favorites] = await Promise.all([fetchPersonas(), fetchMyChats(), fetchFavorites()]);
    setData((d) => ({ ...d, personas, chats, favorites: new Set(favorites) }));
  }, [user]);

  useEffect(() => {
    void loadPublic();
  }, [loadPublic]);

  useEffect(() => {
    if (!authLoading) void loadPrivate();
  }, [authLoading, loadPrivate]);

  const toggleFavorite = async (id: string) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    const isFav = data.favorites.has(id);
    setData((d) => {
      const next = new Set(d.favorites);
      if (isFav) next.delete(id);
      else next.add(id);
      return { ...d, favorites: next };
    });
    try {
      if (isFav) await removeFavorite(id);
      else await addFavorite(id);
    } catch {
      await loadPrivate();
    }
  };

  const openCharacter = (c: Character) => {
    setActiveChatChar(c);
  };

  const navigate = (p: Page) => {
    setActiveChatChar(null);
    setPage(p);
  };

  const openChatFromList = (chat: Chat) => {
    if (chat.character) {
      setActiveChatChar(chat.character);
    }
  };

  const renderPage = () => {
    if (activeChatChar) {
      return (
        <ChatPage
          character={activeChatChar}
          lorebooks={data.lorebooks}
          personas={data.personas}
          onBack={() => setActiveChatChar(null)}
          onChatsChanged={() => void loadPrivate()}
        />
      );
    }
    switch (page) {
      case 'chats':
        return <MyChatsPage chats={data.chats} loading={loading} onOpenChat={openChatFromList} />;
      case 'create':
        return (
          <CreateCharacterPage
            lorebooks={data.lorebooks}
            onCreated={() => void loadPublic()}
            onNavigate={navigate}
          />
        );
      case 'personas':
        return <PersonasPage personas={data.personas} onChanged={() => void loadPrivate()} />;
      case 'lorebooks':
        return <LorebooksPage lorebooks={data.lorebooks} onChanged={() => void loadPublic()} />;
      case 'favorites':
        return (
          <FavoritesPage
            characters={data.characters}
            favorites={data.favorites}
            onToggleFavorite={(id) => void toggleFavorite(id)}
            onOpenCharacter={openCharacter}
          />
        );
      default:
        return (
          <HomePage
            characters={data.characters}
            loading={loading}
            favorites={data.favorites}
            query={query}
            onQueryChange={setQuery}
            activeTag={tag}
            onTagChange={setTag}
            onToggleFavorite={(id) => void toggleFavorite(id)}
            onOpenCharacter={openCharacter}
          />
        );
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar
        page={page}
        onNavigate={navigate}
        mobileOpen={menuOpen}
        onCloseMobile={() => setMenuOpen(false)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-night-950/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
            <button
              onClick={() => setMenuOpen(true)}
              className="btn-ghost !p-2.5 lg:hidden"
              aria-label="Открыть меню"
            >
              <Menu size={18} />
            </button>
            <button
              onClick={() => navigate('home')}
              className="flex min-w-0 items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
            >
              <Search size={15} />
              <span className="truncate">Поиск и каталог персонажей</span>
            </button>
            <div className="ml-auto flex items-center gap-2">
              {user ? (
                <span className="hidden max-w-[180px] truncate rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs text-accent-soft sm:block">
                  {user.email}
                </span>
              ) : (
                <button onClick={() => setAuthOpen(true)} className="btn-primary !py-2 text-xs sm:text-sm">
                  Войти
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{renderPage()}</main>
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
