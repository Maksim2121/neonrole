# Project memory

## Product intent & audience

- Vite + React app: character catalog on the home page; each character opens a chat. Users communicate in Russian; UI copy and error messages are in Russian.
- Backend migrated from Supabase to fully local storage (browser localStorage) because the external DB was unreachable («Failed to fetch»). Registration, login, chat history, created characters, lorebooks, personas, and favorites all persist locally.
- Chat is locked for unauthenticated users: input field disabled; chats, personas, lorebooks require login.
- AI settings (Base URL, API key) remain user-configurable via a settings modal; chats use AI when configured, otherwise a built-in test mode.

## Brand personality & voice

- No explicit brand direction yet; assistant communication is concise, friendly, explains root causes in plain language.

## Visual design & UX direction

- No custom visual system established yet.
- Character avatars: generated SVG with gradients, the character's initial, and decorative elements — one shared mechanism for all avatars.
- UX resilience patterns preferred:
  - Degrade gracefully — clear, specific feedback (yellow in-chat notification) instead of generic failures or blank pages.
  - Error format: «Ошибка API <status>: <message>» with the precise server-provided reason.
  - Catalog should never be empty — fallback content kicks in automatically.

## Decisions, constraints & rationale

- Auth and data layer moved to localStorage behind the same interfaces the pages already used, so page components didn't need rewrites. The Supabase client module was deleted entirely once no usages remained.
- Local auth: duplicate email registration rejected with a clear message; password verified at login; session persists across reloads. No actual credentials ever stored in memory — passwords/keys live only in the app's local storage, never committed.
- AI chat endpoint: Base URL is stripped of trailing slash before appending `/chat/completions` (not `/v1/chat/completions` — double path was a bug). Headers: `Authorization: Bearer <trimmed API key>`, `Content-Type: application/json`. Server error responses are parsed (`error.message`/`message`, else raw body).
- Fallback characters: if catalog is empty, 8 ready-made starter characters (diverse genres/personalities) are shown automatically and persisted.
- Known tradeoff: data is browser-only — clearing site data or switching devices loses the account and chats.

## Open questions & assumptions

- Product purpose/audience beyond "local AI character chat" not yet defined.
- Future sync/Supabase re-integration path undefined (local auth will not match server accounts).
- Assumed error response shape is OpenAI-style (`error.message` or `message`); non-standard providers may need extra parsing.
- Fallback starter characters vs. user-created duplicates after catalog fills up: behavior not defined.
- Latent blank-page crash paths may remain; only the DB-config path was audited.