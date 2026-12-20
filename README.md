# NEXORA AI

Premium AI assistant built with Next.js, Supabase, and OpenAI.

## Setup

1. Install dependencies
   ```bash
   npm install
   ```

2. Configure environment variables
   - Copy `.env.example` to `.env.local` (already created if missing).
   - Fill in:
     - `NEXT_PUBLIC_SUPABASE_URL` – your Supabase project URL
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` – your Supabase anon/public key
     - `OPENAI_API_KEY` – your OpenAI API key
     - `OPENAI_MODEL` (optional) – defaults to `gpt-4.1-mini`

3. Set up Supabase
   - Create a Supabase project.
   - In the Supabase SQL editor, run the contents of `supabase-schema.sql`.
   - In Authentication > URL Configuration, add:
     - Site URL: `http://localhost:3000`
     - Redirect URLs: `http://localhost:3000/auth/callback`

4. Run the dev server
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Features
- Supabase email/password auth (sign up, login, logout, protected app)
- Persistent conversations and messages in Postgres with RLS
- Streaming AI responses via OpenAI Responses API (server-side)
- Markdown + code highlighting, copy/regenerate actions
- Animated AI orb with idle/listening/thinking/speaking/error states
- Voice input (Web Speech Recognition) and voice replies (Speech Synthesis) with graceful fallback
- Attachment upload (text files included as context; images sent for vision understanding)
- Responsive premium dark UI

## Notes
- API keys are used only in server routes (`src/app/api/*`).
- If Supabase/OpenAI env vars are missing, the app shows clear setup errors instead of fake responses.
