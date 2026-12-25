# Project memory

## Product intent & audience

- Vite + React app backed by a Supabase backend (URL + anon key via env vars).
- End users interact with the app through the Bolt preview; correctness of the boot sequence matters (blank-page crashes are a known pain point).

## Brand personality & voice

- No explicit brand direction yet; assistant communication is concise and user-friendly, explaining root causes in plain language.

## Visual design & UX direction

- No custom visual system established yet.
- UX resilience pattern preferred: degrade gracefully — log clear console errors instead of uncaught runtime crashes that blank the page.

## Decisions, constraints & rationale

- Supabase client creation must not throw at import time; if env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are missing, log a clear console message rather than crash the whole React tree.
- Supabase connection settings live in `.env`; Vite reads them only at dev-server startup — config changes require a server restart, and env wiring is made explicit in the server config.
- Never commit or store actual credentials; keep them only in env files / secure storage.

## Open questions & assumptions

- Assumed the blank page was solely caused by missing Supabase config at startup; other latent crash paths may exist and haven't been audited.
- Product purpose and target audience beyond "Supabase-backed app" are not yet known.