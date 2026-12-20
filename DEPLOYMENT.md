# NEXORA AI — Deployment Guide (Vercel + Supabase)

This guide deploys the existing NEXORA AI Next.js app to Vercel with Supabase Auth/Postgres and OpenAI.

## 1) Prerequisites
- GitHub repo: `https://github.com/ayushmishrazx541-blip/aura-ai.git` (pushed)
- Vercel account
- Supabase project
- OpenAI API key

## 2) Supabase setup (production)
1. Create a Supabase project.
2. In **SQL Editor**, run `supabase-schema.sql` from this repo.
3. In **Authentication > Providers**, enable **Email**.
4. In **Authentication > URL Configuration** set:
   - **Site URL:** `https://YOUR-VERCEL-DOMAIN`
   - **Redirect URLs:** add
     - `https://YOUR-VERCEL-DOMAIN/auth/callback`
     - `http://localhost:3000/auth/callback` (for local dev)
5. (Recommended) Configure email templates / SMTP for reliable auth emails.
6. Confirm Row Level Security remains enabled (the schema enables it).

## 3) Vercel setup
1. In Vercel, **Add New Project** → import the GitHub repo `aura-ai`.
2. Framework preset: **Next.js** (auto-detected).
3. Build settings (defaults are fine):
   - Build Command: `npm run build`
   - Output: Next.js default
4. Add **Environment Variables** (Production, and Preview if desired):

   | Name | Value | Notes |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL | public |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key | public |
   | `OPENAI_API_KEY` | your OpenAI API key | **secret (server-only)** |
   | `OPENAI_MODEL` | `gpt-4.1-mini` (or preferred) | optional |
   | `NEXT_PUBLIC_SITE_URL` | `https://YOUR-VERCEL-DOMAIN` | used for metadata/robots/sitemap |

5. Deploy.

## 4) Post-deploy verification
- Visit `/` (landing loads)
- Sign up `/signup` and confirm email flow works
- Log in `/login` and reach `/app`
- Send a message and confirm **real streaming AI response**
- Refresh page and confirm conversation history persists
- Open `/settings`, update name, sign out
- Confirm protected routes redirect when logged out

## 5) Security checklist (production)
- [ ] `OPENAI_API_KEY` is set only in Vercel env (never in client code/git)
- [ ] No `.env*` secrets committed (`.env.example` only)
- [ ] Supabase RLS enabled on `conversations` and `messages`
- [ ] Supabase redirect URLs restricted to your domains
- [ ] Service role key NOT used in app
- [ ] HTTPS enforced by Vercel

## 6) Known limitations / manual items
- Voice uses browser Web Speech APIs (best in Chrome/Edge; requires mic permission).
- Image understanding depends on the selected OpenAI model supporting vision.
- PDF/DOCX extraction, standalone AI-tools dashboard pages, web-search provider, rate limiting, and DB-backed user settings/uploads tables are not fully implemented in this build.
- Three.js/R3F orb was specified; current build uses a Framer Motion orb with real state wiring (performant fallback-style implementation).

## 7) Useful commands
```bash
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```
