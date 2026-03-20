-- =====================================================
-- Plausible-style Analytics Platform - Supabase Schema
-- Run this in the Supabase SQL Editor
-- =====================================================

-- ─── 1. Sites table (multi-site support) ───
CREATE TABLE IF NOT EXISTS public.sites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  domain TEXT NOT NULL UNIQUE,
  timezone TEXT DEFAULT 'UTC',
  public BOOLEAN DEFAULT false,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sites_user_id ON public.sites(user_id);
CREATE INDEX idx_sites_domain ON public.sites(domain);

-- ─── 2. Shared links (public dashboard URLs) ───
CREATE TABLE IF NOT EXISTS public.shared_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT,
  password_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_shared_links_slug ON public.shared_links(slug);

-- ─── 3. Events table (pageviews + custom events) ───
CREATE TABLE IF NOT EXISTS public.events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  -- Event info
  name TEXT NOT NULL DEFAULT 'pageview',
  pathname TEXT NOT NULL,
  hostname TEXT NOT NULL,
  url TEXT,
  referrer TEXT,
  referrer_source TEXT,
  -- User info (anonymized)
  country_code TEXT,
  region TEXT,
  city TEXT,
  -- Device info
  browser TEXT,
  browser_version TEXT,
  os TEXT,
  os_version TEXT,
  device_type TEXT,
  screen_size TEXT,
  -- Custom props
  props JSONB DEFAULT '{}',
  -- Engagement
  scroll_depth INTEGER,
  engagement_time INTEGER DEFAULT 0,
  -- Timestamps
  timestamp TIMESTAMPTZ DEFAULT now()
);

-- Performance indexes for analytics queries
CREATE INDEX idx_events_site_timestamp ON public.events(site_id, timestamp DESC);
CREATE INDEX idx_events_site_name ON public.events(site_id, name);
CREATE INDEX idx_events_session ON public.events(session_id);
CREATE INDEX idx_events_pathname ON public.events(site_id, pathname);
CREATE INDEX idx_events_referrer_source ON public.events(site_id, referrer_source);
CREATE INDEX idx_events_country ON public.events(site_id, country_code);
CREATE INDEX idx_events_browser ON public.events(site_id, browser);
CREATE INDEX idx_events_os ON public.events(site_id, os);
CREATE INDEX idx_events_device ON public.events(site_id, device_type);

-- Partial index for pageviews only (most common query)
CREATE INDEX idx_events_pageviews ON public.events(site_id, timestamp DESC)
  WHERE name = 'pageview';

-- ─── 4. Sessions table (aggregated per-visitor sessions) ───
CREATE TABLE IF NOT EXISTS public.sessions (
  id TEXT PRIMARY KEY, -- hash-based session ID
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  entry_page TEXT,
  exit_page TEXT,
  referrer TEXT,
  referrer_source TEXT,
  country_code TEXT,
  region TEXT,
  city TEXT,
  browser TEXT,
  browser_version TEXT,
  os TEXT,
  os_version TEXT,
  device_type TEXT,
  screen_size TEXT,
  pageviews INTEGER DEFAULT 1,
  events INTEGER DEFAULT 1,
  duration INTEGER DEFAULT 0,
  is_bounce BOOLEAN DEFAULT true,
  started_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sessions_site_started ON public.sessions(site_id, started_at DESC);
CREATE INDEX idx_sessions_source ON public.sessions(site_id, referrer_source);
CREATE INDEX idx_sessions_country ON public.sessions(site_id, country_code);

-- ─── 5. Goals table ───
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  event_name TEXT,
  page_path TEXT,
  display_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT goal_type CHECK (
    (event_name IS NOT NULL AND page_path IS NULL) OR
    (event_name IS NULL AND page_path IS NOT NULL)
  )
);

CREATE INDEX idx_goals_site ON public.goals(site_id);

-- ─── 6. RLS Policies ───
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- Sites: users see only their own sites
CREATE POLICY "Users can view own sites"
  ON public.sites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sites"
  ON public.sites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sites"
  ON public.sites FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sites"
  ON public.sites FOR DELETE
  USING (auth.uid() = user_id);

-- Events: service role inserts, users read their sites
CREATE POLICY "Users can view events for own sites"
  ON public.events FOR SELECT
  USING (site_id IN (SELECT id FROM public.sites WHERE user_id = auth.uid()));

-- Allow service role to insert events (tracker API uses service role)
CREATE POLICY "Service role can insert events"
  ON public.events FOR INSERT
  WITH CHECK (true);

-- Sessions: same pattern
CREATE POLICY "Users can view sessions for own sites"
  ON public.sessions FOR SELECT
  USING (site_id IN (SELECT id FROM public.sites WHERE user_id = auth.uid()));

CREATE POLICY "Service role can insert sessions"
  ON public.sessions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update sessions"
  ON public.sessions FOR UPDATE
  USING (true);

-- Shared links
CREATE POLICY "Users can manage shared links for own sites"
  ON public.shared_links FOR ALL
  USING (site_id IN (SELECT id FROM public.sites WHERE user_id = auth.uid()));

CREATE POLICY "Anyone can view shared links by slug"
  ON public.shared_links FOR SELECT
  USING (true);

-- Goals
CREATE POLICY "Users can manage goals for own sites"
  ON public.goals FOR ALL
  USING (site_id IN (SELECT id FROM public.sites WHERE user_id = auth.uid()));

-- ─── 7. Utility functions for analytics aggregation ───

-- Function: Get visitor count for a time range
CREATE OR REPLACE FUNCTION get_visitor_count(
  p_site_id UUID,
  p_from TIMESTAMPTZ,
  p_to TIMESTAMPTZ
) RETURNS BIGINT AS $$
  SELECT COUNT(DISTINCT session_id)
  FROM public.events
  WHERE site_id = p_site_id
    AND timestamp >= p_from
    AND timestamp <= p_to
    AND name = 'pageview';
$$ LANGUAGE sql STABLE;

-- Function: Get current visitors (last 5 minutes)
CREATE OR REPLACE FUNCTION get_current_visitors(p_site_id UUID)
RETURNS BIGINT AS $$
  SELECT COUNT(DISTINCT session_id)
  FROM public.events
  WHERE site_id = p_site_id
    AND timestamp >= now() - interval '5 minutes'
    AND name = 'pageview';
$$ LANGUAGE sql STABLE;

-- ─── 8. Auto-cleanup: partition by month for large-scale (optional) ───
-- For production at scale, consider partitioning events by month:
-- CREATE TABLE events_2025_01 PARTITION OF events
--   FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
