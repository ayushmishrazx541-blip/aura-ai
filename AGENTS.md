<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# NEXORA AI — Project Rules

## Stack
- Next.js App Router + React + TypeScript (strict) + Tailwind CSS v4
- Framer Motion for animation, Lucide for icons
- OpenAI official JS SDK (`openai`) via server-side Route Handlers only
- Supabase (`@supabase/ssr` + `@supabase/supabase-js`) for auth and Postgres

## Architecture
- `src/app` — routes/layouts/pages and API route handlers
- `src/components` — reusable client/UI components
- `src/lib` — server/client utilities (Supabase clients, helpers)
- `src/types` — shared TypeScript types
- `supabase-schema.sql` — database schema + RLS (source of truth)

## Security & secrets
- NEVER expose secrets to the browser. Only `NEXT_PUBLIC_*` vars may be client-visible.
- `OPENAI_API_KEY` is server-only (used in `src/app/api/*`).
- Never commit `.env`, `.env.local`, `.env.production`, keys, or credentials. Keep `.env.example` with placeholders only.
- Validate/sanitize inputs in API routes; enforce auth + ownership checks server-side.
- Keep Supabase RLS enabled; do not bypass with service-role keys in app code.

## Coding conventions
- Prefer small, reusable components; keep styling consistent with the NEXORA dark/silver theme.
- Use TypeScript types (no `any`); handle loading/empty/error states.
- Use server-side API routes for AI and DB mutations; stream responses when appropriate.
- Preserve existing working features when changing code.
- No fake AI responses, no dead buttons, no placeholder claims.

## Quality gates (must pass before claiming done)
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build`

## Git hygiene
- Inspect `git status`/diff before commits. Never commit secrets or build artifacts.
- Never force-push or overwrite remote history without explicit user confirmation.
