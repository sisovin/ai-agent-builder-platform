# AI Agent Builder Platform

AI Agent Builder Platform is a Next.js + React app for creating, running, and monitoring custom AI agents. It provides a modern, tech-forward UI (deep purple/blue gradients, cyan accents), a design system, a prompt library (16+ productivity modules), streaming chat powered by Gemini 2.5, Supabase backend with Google OAuth, token/usage analytics, and tools for building custom agents and workflows.

This README is a comprehensive guide to the project's goals, architecture, local setup, deployment, database schema, design system, integration notes for Gemini and Supabase, and contributor guidance.

Table of contents
- Project overview
- Key features
- Tech stack
- Architecture & data flow
- Design system & UI tokens
- Screens & components
- Database schema (Supabase)
- Authentication (Supabase Auth with Google OAuth)
- Gemini 2.5 streaming integration (direct Gemini SDK)
- Prompt library & example modules
- Token tracking & analytics
- Local development
- Deployment
- Security & best practices
- Contribution guide
- Roadmap / TODO
- License

---

Project overview
The platform lets users:
- Sign in with Google via Supabase Auth
- Create and customize AI agents (system instructions, tools, memory)
- Use a prompt library (email reply, meeting summary, code helper, research, etc.)
- Chat with agents with real-time streaming responses (Gemini 2.5)
- Track token usage and performance metrics
- Manage agents and prompts from a Dashboard with analytics

Key features
- Header & Footer (responsive, mobile hamburger menu)
- Landing Page (hero, value props, CTA)
- Dashboard (agents, stats, token tracking)
- Prompt Library (16+ modules)
- Chat Interface (streaming AI responses)
- Agent Creation UI (custom instructions, tools, settings)
- Supabase for DB, auth, and real-time subscriptions
- Gemini 2.5 integration for generation & streaming
- Tailwind CSS with semantic design tokens & animations
- Analytics dashboard for token usage and performance

Tech stack
- Next.js (App Router or Pages Router — recommended App Router)
- React (TypeScript)
- Tailwind CSS + Tailwind Typography + Headless UI (optional)
- Supabase (Postgres Database, Auth, Realtime)
- Gemini 2.5 models via direct Gemini SDK (server-side)
- Vercel for frontend deployment (or any other hosting)
- Optional: Docker for local Postgres (if you mirror Supabase locally)

Architecture & data flow
- Frontend (Next.js) authenticates via Supabase Auth (redirects to Supabase-hosted OAuth flow)
- User data, agents, prompts, messages, and analytics stored in Supabase Postgres
- Chat requests and streaming responses proxied by server-side Next.js API routes (so Gemini API key stays server-side)
- Server API streams data to the browser (SSE / WebSocket / TransformStream)
- Realtime sync for chats & agent status via Supabase realtime (or Realtime on Postgres)
- Token usage and response metadata are logged to Supabase for analytics

Design system & UI tokens
Design goals: Deep purple/blue gradients, cyan accents for interactive elements, clean professional interface, smooth animations.

Semantic token examples (Tailwind + CSS variables):
- Colors:
  - --color-bg: #0b1020 (dark)
  - --color-surface: linear-gradient(135deg, #0f1724 0%, #1b1340 100%)
  - --color-primary: #6b21a8 (purple)
  - --color-primary-600: #5b21c9
  - --color-accent: #06b6d4 (cyan)
  - --color-muted: #9aa4bf
  - --color-success: #10b981
  - --color-danger: #ef4444
- Fonts:
  - System UI / Inter / plus a display for headings
- Motion:
  - --motion-fast: 150ms
  - --motion-medium: 300ms
  - --motion-slow: 450ms

Tailwind config snippet (tailwind.config.js):
```js
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary)',
          600: 'var(--color-primary-600)'
        },
        accent: 'var(--color-accent)',
        bg: '#0b1020',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(-4px)' },
          '50%': { transform: 'translateY(4px)' },
        }
      }
    }
  },
  plugins: []
}
```

Screens & components
- Layout
  - Header.tsx: responsive header with mobile drawer/hamburger, account menu, CTA
  - Footer.tsx: multiple link sections, social icons (GitHub, Twitter, Discord)
  - ThemeProvider.tsx: supplies theme tokens and toggles
- Pages
  - / (LandingPage): Hero, features, CTA to Dashboard
  - /dashboard: agent list, quick stats, token balance
  - /library: prompt modules list with filters & search
  - /chat/[agentId]: streaming chat UI
  - /agents/new (or /agent/create): create custom agent form
  - /analytics: token usage charts, top agents, cost estimates
- Core UI
  - Button, Card, Input, Modal, Select, Table, Toggle
  - Chat components: MessageList, MessageBubble, Composer (with streaming indicator)
- Utilities
  - useSupabaseClient: wrapper to get client (server and client usage)
  - useStreamingResponse: client hook to receive streaming data from API route
  - api/ routes: /api/chat/stream, /api/agents, /api/prompts, /api/analytics

Database schema (Supabase)
Supabase Auth handles users. Additional tables:

Example SQL (run via Supabase SQL Editor):
```sql
-- Agents table
create table if not exists agents (
  id uuid default gen_random_uuid() primary key,
  owner uuid references auth.users(id) on delete cascade,
  name text not null,
  description text,
  instructions text,
  model text default 'gemini-2.5',
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Prompts / Prompt Modules
create table if not exists prompt_modules (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  description text,
  schema jsonb, -- form fields and types
  template text, -- prompt template
  category text,
  created_at timestamptz default now()
);

-- Messages / Chat History
create table if not exists messages (
  id uuid default gen_random_uuid() primary key,
  agent_id uuid references agents(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text, -- 'user' | 'assistant' | 'system'
  content text,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Token usage / analytics
create table if not exists token_usage (
  id uuid default gen_random_uuid() primary key,
  agent_id uuid references agents(id),
  user_id uuid references auth.users(id),
  model text,
  prompt_tokens integer default 0,
  completion_tokens integer default 0,
  total_tokens integer generated always as (coalesce(prompt_tokens,0) + coalesce(completion_tokens,0)) stored,
  cost numeric default 0,
  created_at timestamptz default now()
);
```

Authentication (Supabase Auth with Google OAuth)
1. In Supabase Dashboard -> Authentication -> Providers -> enable Google.
2. Set OAuth client ID & secret (from Google Cloud Console).
3. In Supabase project settings, set Redirect URLs to:
   - https://yourdomain.com/api/auth/callback (or NextAuth-style if used)
   - http://localhost:3000/api/auth/callback (for local dev)
4. Frontend uses supabase-js:
```ts
// client-side:
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: `${NEXT_PUBLIC_BASE_URL}/dashboard` }
});
```
5. Use Supabase session on server-side to authorize API routes.

Gemini 2.5 streaming integration (direct Gemini SDK)
Important: Keep API keys server-side. The architecture here uses Next.js API routes to call Gemini with server-side credentials and stream responses to the browser.

High-level:
- Client posts a chat start to /api/chat/stream with agentId and message
- Server opens a streaming request to Gemini (Gemini SDK or HTTP streaming endpoint)
- Server proxies streaming tokens/chunks to client via SSE or fetch ReadableStream

Example server-side pseudocode (Next.js API route):
```ts
// pages/api/chat/stream.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { createGeminiClient } from 'lib/gemini'; // abstracted client
import { getSupabaseServerClient } from 'lib/supabaseServer';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { agentId, message } = req.body;
  // Validate, authenticate using Supabase session header cookie
  // Create a Gemini streaming request. Implementation depends on Gemini SDK:
  const gemini = createGeminiClient({ apiKey: process.env.GEMINI_API_KEY });
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const stream = await gemini.createStream({
    model: 'gemini-2.5', 
    input: /* prompt assembled from agent/system + message */
  });

  // pipe the SDK streaming result to response as SSE or chunked text
  for await (const chunk of stream) {
    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  }
  res.write(`data: [DONE]\n\n`);
  res.end();
}
```

Client-side SSE example (hook):
```ts
const sse = new EventSource(`/api/chat/stream?agentId=${agentId}&message=${encodeURIComponent(text)}`);
sse.onmessage = (evt) => {
  if (evt.data === '[DONE]') {
    sse.close();
  } else {
    const chunk = JSON.parse(evt.data);
    // append chunk.text to UI
  }
};
```

Notes:
- Replace pseudocode with the actual Gemini SDK streaming API you have access to.
- The Gemini SDK might use WebSocket/HTTP stream or its own client library. Wrap it in an API route so keys never hit the client.
- Add backpressure & reconnect logic on client.

Prompt library & example modules
The platform ships with 16+ prompt modules. Each module contains:
- slug: unique id
- title: name
- description
- schema: JSON Schema for input form
- template: the final assembled prompt

Example modules (short list):
- email_reply — Email reply composer (inputs: tone, recipient, original email)
- meeting_summary — Summarize meeting notes (inputs: notes, length)
- code_assistant — Fix / explain code (inputs: language, code)
- research_brief — Quick research summary (inputs: topic, depth, sources)
- content_ideas — Blog post ideas (inputs: audience, topic)
- extract_entities — Extract structured data (inputs: text)
- ux_review — UX critique (inputs: URL, screenshots)
- bug_report — Create bug reproduction steps (inputs: description, logs)
- translation — Translate text (inputs: target language)
- email_subjects — Generate subject lines
- cold_email — Cold outreach email generator
- meeting_agenda — Create meeting agenda
- TLDR — Summarize long text
- PR_description — Create nice PR description from commit messages
- reply_customer_support — Customer support response generator
- calendar_email — Build calendar invite email

Each module should have a UI: preview template, editable fields, run button. Running a module will:
1. Assemble prompt (inject variables)
2. Call /api/chat/stream with model params and stream results to Chat UI
3. Optionally save message to messages table

Token tracking & analytics
- Log prompt_tokens and completion_tokens returned by Gemini or computed approx.
- Record token usage per request in token_usage table
- Build analytics page showing per-agent and per-user usage, costs, and trends
- Example analytic endpoints:
  - GET /api/analytics/usage?range=30d
  - GET /api/analytics/top-agents?range=30d
- Use charting library (Recharts, Chart.js, or ApexCharts) for visuals

Local development
Prereqs:
- Node.js 18+ (or LTS)
- pnpm / yarn / npm
- Supabase project (or local Supabase CLI)
- Gemini API key (server-only)
- Google Cloud OAuth credentials (for Supabase Google OAuth)

Environment variables (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=https://xyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=public-anon-key
SUPABASE_SERVICE_ROLE_KEY=service_role_secret   # server-only
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5

# Optional
NEXTAUTH_URL=http://localhost:3000
```

Install & run:
```bash
# from project root
pnpm install
# set up Tailwind (if needed) and environment
pnpm dev
```

Seeding prompt modules
Create a seed script that inserts prompt_modules rows into Supabase. Example node script uses supabase-js to upsert entries.

Deployment
- Frontend: Vercel recommended (Next.js optimized)
- Backend DB & Auth: Supabase (hosted)
- Steps:
  1. Create Supabase project, enable Google OAuth, copy env vars into Vercel.
  2. Add GEMINI_API_KEY to Vercel secrets.
  3. Deploy Next.js app to Vercel and configure environment variables.
  4. Set allowed redirect URIs in Supabase Auth and Google Cloud Console.
  5. Ensure CORS/redirects are set.

Security & best practices
- Never expose GEMINI_API_KEY or SUPABASE_SERVICE_ROLE_KEY to the client.
- Rate-limit endpoints and implement usage quotas.
- Validate user input & sanitize prompt variables.
- Use Supabase Row Level Security (RLS) to protect user data and enforce ownership.
- Use server-side checks for any cost-related operations.

CI & Testing
- Add GitHub Actions for:
  - lint (eslint, prettier)
  - typecheck (tsc)
  - tests (Jest or Vitest)
  - optionally deploy to preview environments
- Unit test the prompt assembly, streaming parsers, and Supabase server helpers.

Contribution guide
- Follow the style in /CONTRIBUTING.md (create one with branch naming, PR template).
- Keep components small and accessible.
- Add storybook stories for design system components.
- Write tests for new features.
- Fill in the prompt library in /data/prompts/*.json for version control.

Roadmap / TODO
- [ ] Full Gemini 2.5 SDK implementation and sample streaming contract
- [ ] Add user-level billing & quotas
- [ ] Expand prompt library with marketplace / community prompts
- [ ] Integrate advanced tools (retrievers, vector DBs) for agent memory
- [ ] Implement multi-turn agent memory with embeddings (Supabase Vector or pgvector)
- [ ] Add more analytics and alerting

Appendices

A. Example prompt template (email_reply)
```txt
You are an assistant that composes professional email replies.

Context:
{{original_email}}

Tone: {{tone}}
Goal: Reply concisely and include next steps.

Reply:
{{user_instructions}}
```
B. Example Supabase RLS policy (agents table)
```sql
-- allow owners to manage their agents only
create policy "Allow owner access" on agents
  for all
  using (auth.uid() = owner)
  with check (auth.uid() = owner);
```

C. Gemini streaming tips
- Request streaming from Gemini when available (chunked responses).
- On the server, forward chunks quickly to minimize client latency.
- Persist chunked partials to messages table only when final message complete or periodically for recoverability.

D. Environment variable checklist
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY (server-only)
- NEXT_PUBLIC_BASE_URL
- GEMINI_API_KEY
- GEMINI_MODEL ("gemini-2.5")
- VERCEL_URL (for deployment)

E. Helpful links
- Supabase docs: https://supabase.com/docs
- Tailwind CSS docs: https://tailwindcss.com/docs
- Next.js docs: https://nextjs.org/docs
- Gemini docs: replace with official Gemini SDK docs for streaming usage

License
This project is provided under the MIT License. See LICENSE for details.

Acknowledgements
- Design inspiration: modern AI tooling dashboards
- Powered by Supabase and Gemini models

---

What would you like me to generate next? I can create files for the design system and a starter set of components and API routes tailored to Supabase + Gemini streaming.
