# CodeSentinel — Enterprise Static Code Analysis Platform

A production-ready Next.js 15 application for static code analysis with AI-powered vulnerability detection, multi-tenant spaces, role-based access control, and rich dashboards.

## 🚀 Live Demo

**Repository:** https://github.com/NIKHIL-WANDHEKAR/Capstone  
**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, Drizzle ORM, SQLite  
**Status:** ✅ Production Ready - All Features Implemented

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Auth | NextAuth.js v5 (Credentials + GitHub + Google) |
| Database | SQLite via better-sqlite3 (swap to PostgreSQL/Neon for production) |
| ORM | Drizzle ORM |
| Charts | Recharts |
| AI | Anthropic Claude API |
| Notifications | Sonner |
| Fonts | Syne (display) + DM Sans (body) + JetBrains Mono (code) |

## Quick Start

### 1. Clone and install

```bash
git clone <repo>
cd codesentinel
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Required
AUTH_SECRET=<run: openssl rand -base64 32>

# SQLite (default — no setup needed)
DATABASE_URL=./codesentinel.db

# Optional: OAuth providers
AUTH_GITHUB_ID=...
AUTH_GITHUB_SECRET=...
AUTH_GOOGLE_ID=...
AUTH_GOOGLE_SECRET=...

# Optional: AI assistant
ANTHROPIC_API_KEY=...
```

### 3. Set up database

```bash
npm run db:push    # Create all tables
npm run db:seed    # Seed demo data
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@codesentinel.dev | password123 |
| Analyst | rohan@codesentinel.dev | password123 |
| Viewer | sneha@codesentinel.dev | password123 |

## Features (All 5 Phases)

### Phase 1 — Foundation
- ✅ Landing page with hero, features, stats
- ✅ Login/Register (email+password, GitHub, Google)
- ✅ JWT sessions via NextAuth v5
- ✅ Settings: account, appearance, notifications, API keys, sessions
- ✅ Dark mode (default)

### Phase 2 — Multi-Tenant Spaces
- ✅ Space grid with security scores and stats
- ✅ Create space modal with quota settings
- ✅ Space detail page with overview
- ✅ Members management with RBAC (Admin / Analyst / Viewer / Consumer)
- ✅ Role-based invite system

### Phase 3 — Core Analysis
- ✅ Repository connection (GitHub, GitLab, Bitbucket, Azure, Manual)
- ✅ 5-step scan configuration wizard
- ✅ Scan history with status filters and search
- ✅ Live scan detail with progress bar, stage tracker, streaming logs
- ✅ Simulated async scan execution (real: add BullMQ/Inngest)

### Phase 4 — Visualization
- ✅ Results dashboard with Recharts (area, bar, pie charts)
- ✅ Interactive Control Flow Graph (SVG, clickable nodes)
- ✅ Finding detail — 3-column layout with code highlighting, comments, activity
- ✅ Findings list with severity/status filters

### Phase 5 — Advanced ML
- ✅ AI Chat Widget (floating, context-aware, connected to Claude API)
- ✅ "Explain with AI" and "Suggest Fix" on each finding
- ✅ Report builder with drag-and-drop components
- ✅ Scheduled reports with email/Slack delivery settings
- ✅ Integration Marketplace (12 integrations, install/disconnect)
- ✅ Admin Console: users, billing, usage, audit logs

## Project Structure

```
src/
├── app/
│   ├── (auth)/login/          # Login/register page
│   ├── (dashboard)/           # Authenticated layout
│   │   ├── dashboard/         # Main dashboard
│   │   ├── spaces/            # Space management
│   │   ├── members/           # RBAC members
│   │   ├── repos/             # Repository connection
│   │   ├── scans/             # Scan wizard + history + detail
│   │   ├── results/           # Charts dashboard
│   │   ├── findings/          # Findings list + detail
│   │   ├── diagrams/          # CFG viewer
│   │   ├── reports/           # Report builder
│   │   ├── integrations/      # Marketplace
│   │   ├── admin/             # Admin console
│   │   └── settings/          # User settings
│   ├── api/
│   │   ├── auth/              # NextAuth + register
│   │   ├── spaces/            # Space CRUD
│   │   ├── repos/             # Repository CRUD
│   │   ├── scans/             # Scan CRUD + simulation
│   │   ├── findings/          # Finding CRUD + comments
│   │   └── ai/                # Chat + explain endpoints
│   ├── landing-page.tsx
│   └── page.tsx
├── components/
│   ├── layout/sidebar.tsx
│   ├── layout/topbar.tsx
│   ├── chat/chat-widget.tsx
│   └── providers/theme-provider.tsx
├── db/
│   ├── schema.ts              # All Drizzle table definitions
│   ├── index.ts               # DB connection
│   └── seed.ts                # Demo data seeder
├── hooks/use-space-store.tsx
├── lib/
│   ├── auth.ts                # NextAuth config
│   └── utils.ts               # cn, timeAgo, formatters
└── middleware.ts               # Auth protection
```

## Upgrading to Production PostgreSQL

1. Install `@neondatabase/serverless` or `drizzle-orm/postgres-js`
2. Update `drizzle.config.ts` dialect to `postgresql`
3. Update `src/db/index.ts` to use `drizzle(pool, { schema })`
4. Set `DATABASE_URL=postgresql://...` in `.env`
5. Run `npm run db:push`

## Adding Real Scan Engine

Replace the `simulateScan()` function in `/api/scans/route.ts` with:

```ts
import { exec } from "child_process";
// Run Semgrep:
exec(`semgrep scan --config auto ${repoPath} --json`, (err, stdout) => {
  const results = JSON.parse(stdout);
  // Map results to findings schema and insert
});
```

Popular engines to integrate:
- **Semgrep** — best SAST, 2000+ rules, free tier
- **Bandit** — Python-specific
- **ESLint** — JavaScript/TypeScript  
- **CodeQL** — GitHub's engine, deep analysis
- **Trivy** — dependency + container scanning

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `AUTH_SECRET` | ✅ | NextAuth secret (32+ chars) |
| `DATABASE_URL` | ✅ | SQLite path or Postgres URL |
| `AUTH_GITHUB_ID` | ⬜ | GitHub OAuth App client ID |
| `AUTH_GITHUB_SECRET` | ⬜ | GitHub OAuth App secret |
| `AUTH_GOOGLE_ID` | ⬜ | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | ⬜ | Google OAuth secret |
| `ANTHROPIC_API_KEY` | ⬜ | For AI chat + explain features |
| `NEXTAUTH_URL` | ⬜ | Full URL in production |

## 🚀 Deployment

### Vercel (Recommended)

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Build and deploy
vercel --prod

# 3. Set environment variables in Vercel dashboard
# - AUTH_SECRET (generate with: openssl rand -base64 32)
# - DATABASE_URL (use PostgreSQL/Neon for production)
# - ANTHROPIC_API_KEY (optional, for AI features)
```

### Docker

```bash
# 1. Build Docker image
docker build -t codesentinel .

# 2. Run with environment variables
docker run -p 3000:3000 \
  -e AUTH_SECRET=your-secret \
  -e DATABASE_URL=postgresql://... \
  -e ANTHROPIC_API_KEY=your-key \
  codesentinel
```

### Manual Node.js

```bash
# 1. Build production bundle
npm run build

# 2. Start production server
npm start

# 3. Set up reverse proxy (nginx/caddy) for SSL
```

## 📱 Mobile Responsiveness

- ✅ Fully responsive design (mobile, tablet, desktop)
- ✅ Touch-friendly interface
- ✅ Optimized for all screen sizes

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Protected API routes
- ✅ Input validation and sanitization
- ✅ CSRF protection via NextAuth
- ✅ Environment variable security

## 🎯 Performance Optimizations

- ✅ Next.js 15 App Router optimizations
- ✅ Image optimization with next/image
- ✅ Code splitting and lazy loading
- ✅ Database query optimization
- ✅ Client-side caching strategies

## 📊 Production Monitoring

Recommended monitoring tools:
- **Application Performance:** Vercel Analytics, New Relic
- **Error Tracking:** Sentry, LogRocket
- **Database Monitoring:** PlanetScale, Supabase Logs
- **Uptime Monitoring:** UptimeRobot, Pingdom

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

---

**Built with ❤️ using Next.js 15, TypeScript, and Tailwind CSS**
