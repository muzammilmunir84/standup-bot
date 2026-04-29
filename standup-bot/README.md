# ⚡ Smart Standup Bot

> Transform messy daily updates into clean, structured standup summaries — powered by GPT-4o.

---

## ✨ Features

- **AI Summarization** — Converts freeform text to Yesterday / Today / Blockers format
- **Context-Aware** — Previous standup is passed as context to the AI for continuity
- **History Feed** — All standups stored and accessible, latest first
- **Copy to Clipboard** — One-click copy of any formatted summary
- **Keyboard Shortcut** — `⌘ + Enter` to generate (Mac) / `Ctrl + Enter` (Windows)

---

## 🗂 Folder Structure

```
standup-bot/
├── app/
│   ├── api/
│   │   └── standup/
│   │       └── route.ts          # POST + GET API endpoints
│   ├── components/
│   │   ├── StandupForm.tsx       # Textarea input + generate button
│   │   ├── HistoryFeed.tsx       # Accordion history list
│   │   └── FormattedOutput.tsx   # Formatted AI result card
│   ├── globals.css               # All styling (dark, monospace theme)
│   ├── layout.tsx                # Root layout + fonts
│   ├── page.tsx                  # Server component (loads initial data)
│   └── HomeClient.tsx            # Client shell (holds state)
├── lib/
│   ├── openai.ts                 # OpenAI client + system prompt
│   ├── supabase.ts               # Supabase clients (anon + admin)
│   └── types.ts                  # TypeScript interfaces
├── supabase/
│   └── schema.sql                # Database schema (run once in Supabase)
├── .env.example                  # Environment variable template
├── next.config.js
├── tsconfig.json
└── package.json
```

---

## ⚙️ Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo>
cd standup-bot
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 3. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) → create a new project
2. Navigate to **SQL Editor** → **New Query**
3. Paste and run the contents of `supabase/schema.sql`
4. Copy your **Project URL** and **API Keys** from **Settings → API**

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add your environment variables in Vercel's dashboard under **Settings → Environment Variables**.

---

## 🧠 AI Behavior

### System Prompt Strategy

The AI uses a strict system prompt that enforces:
- Exactly 3 sections: `Yesterday`, `Today`, `Blockers`
- Bullet-point format with `•` prefix
- No hallucination — only what's in the input
- Grammar and clarity correction
- `None` written if a section is missing

### Context Window (Bonus Feature)

The most recent standup is fetched from the database and passed as context to the AI. This allows the model to:
- Understand continuity ("I finished X today" refers to something started yesterday)
- Avoid repetition in summaries
- Produce more intelligent, coherent output over time

---

## 🔐 Security

| Practice | Implementation |
|---|---|
| No hardcoded secrets | All keys in `.env.local` / Vercel env vars |
| Server-only AI calls | OpenAI called only in Next.js API routes |
| Service role scoped | `supabaseAdmin` only used server-side |
| Input validation | Length check + type guard before AI call |
| RLS enabled | Supabase Row-Level Security active on table |

---

## 🔌 Optional: GitHub MCP Integration

To connect standup content with your GitHub activity (PRs, issues, commits):

1. Install GitHub MCP server: `npx @modelcontextprotocol/server-github`
2. Configure it in your MCP host (Claude Desktop, Cursor, etc.)
3. Modify the user prompt in `lib/openai.ts` to accept a `github_context` parameter:

```typescript
export function buildUserPrompt(
  rawInput: string,
  previousStandup?: ...,
  githubActivity?: string   // injected from GitHub MCP
) {
  let prompt = "";
  if (githubActivity) {
    prompt += `GITHUB ACTIVITY (reference only, do not repeat verbatim):\n${githubActivity}\n\n`;
  }
  // ... rest of prompt
}
```

4. In your API route, call your GitHub MCP tool to pull yesterday's commits/PRs and pass it to `buildUserPrompt`.

---

## 📦 Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| AI | OpenAI GPT-4o |
| Database | Supabase (PostgreSQL) |
| Styling | Pure CSS (custom properties) |
| Fonts | IBM Plex Mono + Sora |
| Deployment | Vercel |
