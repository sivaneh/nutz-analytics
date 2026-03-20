# Analytics Dashboard

A complete, self-hostable web analytics platform built with **Next.js 15 + Supabase** — inspired by [Plausible Analytics](https://plausible.io).

Privacy-friendly, lightweight, and easy to deploy on Vercel.

## Features

- **Tracker Script** — Lightweight JS snippet (~1.5KB) for websites
- **Dashboard** — 6 panel layout: Top Stats + Graph, Sources, Pages, Locations, Browsers/OS/Devices, Goals/Conversions
- **Multi-site** — Add and manage multiple domains
- **Shared Links** — Public dashboard URLs (no login required)
- **Auth** — Supabase authentication (email/password)
- **Engagement Tracking** — Scroll depth + time on page
- **SPA Support** — Auto-tracks client-side route changes
- **Geo Data** — Country/region/city via Vercel headers (free)

## Architecture

```
┌────────────────────────────────────────┐
│  Website (your-site.com)               │
│  <script src="/tracker/script.js">     │
└──────────────┬─────────────────────────┘
               │ POST /api/event
               ▼
┌────────────────────────────────────────┐
│  Next.js App (Vercel)                  │
│  ├── /api/event    → Event ingestion   │
│  ├── /api/stats    → Analytics queries │
│  ├── /api/sites    → Site CRUD         │
│  ├── /[domain]     → Dashboard UI      │
│  ├── /share/[slug] → Public dashboard  │
│  └── /sites        → Site management   │
└──────────────┬─────────────────────────┘
               │
               ▼
┌────────────────────────────────────────┐
│  Supabase                              │
│  ├── Auth (login/signup)               │
│  ├── events table (pageviews, events)  │
│  ├── sessions table (visitor sessions) │
│  ├── sites table (multi-site)          │
│  ├── goals table (conversions)         │
│  └── shared_links table                │
└────────────────────────────────────────┘
```

## Quick Start

### 1. Create Supabase Project

Go to [supabase.com](https://supabase.com) and create a new project.

### 2. Run Database Schema

Open the SQL Editor in your Supabase dashboard and run the contents of `supabase-schema.sql`.

### 3. Configure Environment

```bash
cp .env.local .env.local
```

Fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Add Tracker to Your Website

After creating a site in the dashboard, add to your website's `<head>`:

```html
<script defer data-domain="your-site.com" src="https://your-analytics.vercel.app/tracker/script.js"></script>
```

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

Vercel automatically provides geo headers (`x-vercel-ip-country`, etc.) for free, giving you location data without any external services.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── event/route.ts       # Event ingestion (tracker → DB)
│   │   ├── stats/route.ts       # Analytics query API
│   │   └── sites/route.ts       # Site CRUD + shared links
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/
│   │   ├── sites/page.tsx       # Site list
│   │   └── [domain]/
│   │       ├── page.tsx         # Main dashboard
│   │       └── settings/page.tsx
│   └── share/[shareId]/page.tsx # Public shared dashboard
├── components/
│   ├── dashboard/
│   │   ├── VisitorGraph.tsx     # Top stats + line chart
│   │   ├── SourcesPanel.tsx     # Traffic sources
│   │   ├── PagesPanel.tsx       # Top/Entry/Exit pages
│   │   ├── LocationsPanel.tsx   # Countries/Regions/Cities
│   │   ├── DevicesPanel.tsx     # Browsers/OS/Devices
│   │   ├── ConversionsPanel.tsx # Goals tracking
│   │   └── DashboardHeader.tsx  # Period selector
│   └── ui/
│       ├── ListReport.tsx       # Reusable bar-list
│       ├── TabBar.tsx
│       └── Panel.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts            # Browser Supabase client
│   │   └── server.ts            # Server + Admin clients
│   ├── stats.ts                 # Analytics query engine
│   ├── referrer.ts              # Source detection
│   ├── format.ts                # Number/duration formatting
│   └── use-stats.ts             # React hook for fetching
├── middleware.ts                 # Auth protection
public/
└── tracker/
    └── script.js                # Tracker script
supabase-schema.sql              # Full database schema
```

## Custom Events

Send custom events from your website:

```javascript
// After the tracker script loads
plausible('Signup', { props: { plan: 'premium' } })
plausible('Download', { props: { file: 'whitepaper.pdf' } })
```

## Tracker Script Options

```html
<!-- Basic -->
<script defer data-domain="example.com" src="https://analytics.example.com/tracker/script.js"></script>

<!-- Allow localhost tracking (for development) -->
<script defer data-domain="example.com" data-local src="https://analytics.example.com/tracker/script.js"></script>

<!-- Custom API endpoint -->
<script defer data-domain="example.com" data-api="https://proxy.example.com/api/event" src="https://analytics.example.com/tracker/script.js"></script>
```

## License

MIT
