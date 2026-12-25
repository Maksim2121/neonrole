# Project memory

## Product intent & audience

- Vite + React app with a Supabase backend (URL + anon key via env vars) and built-in AI chat (OpenAI-compatible APIs). Users interact through the Bolt preview; resilient error handling matters (blank-page crashes were a known pain point).
- Core feature: a character catalog on the home page where each character opens a chat. Chats use AI when an API key is configured, otherwise a built-in test mode.
- Users communicate in Russian; UI copy and error messages are in Russian.
- AI settings (Base URL, API key) are user-configurable via a settings modal.

## Brand personality & voice

- No explicit brand direction yet; assistant communication is concise, friendly, explains root causes in plain language.

## Visual design & UX direction

- No custom visual system established yet.
- Character avatars: generated SVG with gradients, the character's initial, and decorative elements — one shared mechanism for all avatars, including fallback characters.
- UX resilience patterns preferred:
  - Degrade gracefully — clear, specific feedback (yellow in-chat notification) instead of generic failures or blank pages.
  - Error format: «Ошибка API <status>: <message>» with the precise server-provided reason.
  - Catalog should never be empty — fallback content kicks in automatically.

## Decisions, constraints & rationale

- Supabase client creation must not throw at import time; missing env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) log a console message instead of crashing the React tree. Env changes require dev-server restart.
- Never commit or store actual credentials; API keys live in env files / settings modal / secure storage only.
- AI chat endpoint: Base URL is stripped of trailing slash before appending `/chat/completions` (not `/v1/chat/completions` — many providers include `/v1` already; double path was a bug). Headers: `Authorization: Bearer <trimmed API key>`, `Content-Type: application/json`.
- Server error responses are parsed (extract `error.message`/`message` from JSON, else raw body) so users see the exact server reason.
- Fallback characters: if the DB returns no characters or the connection fails, the home page automatically shows 8 ready-made starter characters (diverse genres/personalities: wizard-librarian, shy anime schoolgirl, mercenary, thief, cyberpunk mechanic, coffee-shop owner, mysterious informant, elven ranger) and persists them to localStorage. They open chats immediately, but messages won't persist while Supabase is down.

## Open questions & assumptions

- Product purpose/audience beyond "Supabase-backed AI character chat" not yet defined.
- Latent blank-page crash paths may remain; only the Supabase-config path was audited.
- Assumed error response shape is OpenAI-style (`error.message` or `message`); non-standard providers may need extra parsing.
- Fallback character behavior when DB recovers (e.g., deduplication vs. local starter characters) is not yet defined.