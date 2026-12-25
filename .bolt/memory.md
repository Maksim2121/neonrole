# Project memory

## Product intent & audience

- Vite + React app with a Supabase backend (URL + anon key via env vars) and a built-in AI chat feature that calls OpenAI-compatible APIs.
- End users interact through the Bolt preview; correctness of boot sequence and resilient error handling matter (blank-page crashes were a known pain point).
- AI settings (Base URL, API key) are user-configurable via a settings modal.

## Brand personality & voice

- No explicit brand direction yet; assistant communication is concise and user-friendly, explaining root causes in plain language.

## Visual design & UX direction

- No custom visual system established yet.
- UX resilience pattern preferred: degrade gracefully — show clear, specific feedback (yellow in-chat notification) instead of generic failure messages or blank-page crashes.
- Error surfacing pattern: yellow notification showing precise server-provided reason in the format «Ошибка API <status>: <message>».

## Decisions, constraints & rationale

- Supabase client creation must not throw at import time; missing env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) log a clear console message rather than crash the React tree.
- Supabase settings live in `.env`; Vite reads them only at dev-server startup — config changes require a restart.
- Never commit or store actual credentials; API keys live in env files / settings modal / secure storage only.
- AI chat endpoint: Base URL is stripped of trailing slash before appending `/chat/completions` (not `/v1/chat/completions`, since many providers already include `/v1` in Base URL — double path was a bug).
- Request headers: `Authorization: Bearer <API_KEY>` (key trimmed of whitespace) and `Content-Type: application/json`.
- Server error responses are parsed: extract `error.message` / `message` from JSON, or fall back to raw response body, so the user sees the exact server reason instead of a generic phrase.

## Open questions & assumptions

- Product purpose and target audience beyond "Supabase-backed app with AI chat" are not yet defined.
- Other latent blank-page crash paths may exist; only the Supabase-config path was audited.
- Assumed error response shape is OpenAI-style (`error.message` or `message`); non-standard providers may need additional parsing.