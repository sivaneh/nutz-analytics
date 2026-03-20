import { SupabaseClient } from "@supabase/supabase-js";
import { periodToDateRange, type Period } from "./format";

interface StatsParams {
  siteId: string;
  period: Period;
  from?: string;
  to?: string;
}

// ─── Top Stats (header metrics) ───
export async function getTopStats(db: SupabaseClient, params: StatsParams) {
  const { from, to } = getRange(params);
  const siteId = params.siteId;

  // Previous period for comparison
  const duration = to.getTime() - from.getTime();
  const prevFrom = new Date(from.getTime() - duration);
  const prevTo = new Date(from.getTime() - 1);

  const [current, previous, currentVisitors] = await Promise.all([
    getMetricsForRange(db, siteId, from, to),
    getMetricsForRange(db, siteId, prevFrom, prevTo),
    getCurrentVisitors(db, siteId),
  ]);

  return {
    currentVisitors,
    stats: [
      buildStat("visitors", "Unique Visitors", current.visitors, previous.visitors),
      buildStat("visits", "Total Visits", current.visits, previous.visits),
      buildStat("pageviews", "Total Pageviews", current.pageviews, previous.pageviews),
      buildStat("views_per_visit", "Views Per Visit",
        current.visits > 0 ? +(current.pageviews / current.visits).toFixed(2) : 0,
        previous.visits > 0 ? +(previous.pageviews / previous.visits).toFixed(2) : 0
      ),
      buildStat("bounce_rate", "Bounce Rate",
        current.visits > 0 ? Math.round((current.bounces / current.visits) * 100) : 0,
        previous.visits > 0 ? Math.round((previous.bounces / previous.visits) * 100) : 0
      ),
      buildStat("visit_duration", "Visit Duration",
        current.visits > 0 ? Math.round(current.totalDuration / current.visits) : 0,
        previous.visits > 0 ? Math.round(previous.totalDuration / previous.visits) : 0
      ),
    ],
  };
}

// ─── Main Graph Data ───
export async function getMainGraph(db: SupabaseClient, params: StatsParams & { metric: string }) {
  const { from, to } = getRange(params);
  const metric = params.metric || "visitors";

  // Determine interval based on period
  const interval = getInterval(params.period);

  const { data: events } = await db
    .from("events")
    .select("timestamp, session_id")
    .eq("site_id", params.siteId)
    .eq("name", "pageview")
    .gte("timestamp", from.toISOString())
    .lte("timestamp", to.toISOString())
    .order("timestamp", { ascending: true });

  if (!events?.length) return { labels: [], data: [], interval };

  const buckets = bucketize(events, from, to, interval);

  const labels = buckets.map((b) => b.label);
  const data = buckets.map((b) => {
    if (metric === "visitors") return new Set(b.events.map((e: any) => e.session_id)).size;
    return b.events.length; // pageviews
  });

  return { labels, data, interval };
}

// ─── Breakdown queries (sources, pages, browsers, etc.) ───
export async function getBreakdown(
  db: SupabaseClient,
  params: StatsParams & { property: string; limit?: number }
) {
  const { from, to } = getRange(params);
  const limit = params.limit || 9;

  // Map property names to the correct source table/column
  const propertyConfig = getPropertyConfig(params.property);

  if (propertyConfig.table === "sessions") {
    return getSessionBreakdown(db, params.siteId, from, to, propertyConfig.column, limit);
  }

  return getEventBreakdown(db, params.siteId, from, to, propertyConfig.column, limit);
}

// ─── Source/Channel specific ───
export async function getSources(db: SupabaseClient, params: StatsParams) {
  const { from, to } = getRange(params);

  const { data: sessions } = await db
    .from("sessions")
    .select("referrer_source, id")
    .eq("site_id", params.siteId)
    .gte("started_at", from.toISOString())
    .lte("started_at", to.toISOString());

  if (!sessions?.length) return [];

  const counts: Record<string, number> = {};
  sessions.forEach((s: any) => {
    const src = s.referrer_source || "Direct / None";
    counts[src] = (counts[src] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([name, visitors]) => ({ name, visitors }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 9);
}

export async function getPages(db: SupabaseClient, params: StatsParams & { type?: string }) {
  const { from, to } = getRange(params);
  const type = params.type || "pages";

  if (type === "entry-pages" || type === "exit-pages") {
    const col = type === "entry-pages" ? "entry_page" : "exit_page";
    const { data: sessions } = await db
      .from("sessions")
      .select(`${col}, id`)
      .eq("site_id", params.siteId)
      .gte("started_at", from.toISOString())
      .lte("started_at", to.toISOString())
      .not(col, "is", null);

    if (!sessions?.length) return [];

    const counts: Record<string, number> = {};
    sessions.forEach((s: any) => {
      const page = s[col];
      if (page) counts[page] = (counts[page] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, visitors]) => ({ name, visitors }))
      .sort((a, b) => b.visitors - a.visitors)
      .slice(0, 9);
  }

  // Top pages
  const { data: events } = await db
    .from("events")
    .select("pathname, session_id")
    .eq("site_id", params.siteId)
    .eq("name", "pageview")
    .gte("timestamp", from.toISOString())
    .lte("timestamp", to.toISOString());

  if (!events?.length) return [];

  const counts: Record<string, Set<string>> = {};
  events.forEach((e: any) => {
    if (!counts[e.pathname]) counts[e.pathname] = new Set();
    counts[e.pathname].add(e.session_id);
  });

  return Object.entries(counts)
    .map(([name, sessions]) => ({ name, visitors: sessions.size }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 9);
}

export async function getCountries(db: SupabaseClient, params: StatsParams) {
  return getSessionBreakdown(
    db, params.siteId,
    ...Object.values(getRange(params)) as [Date, Date],
    "country_code", 9
  );
}

export async function getBrowsers(db: SupabaseClient, params: StatsParams) {
  return getSessionBreakdown(
    db, params.siteId,
    ...Object.values(getRange(params)) as [Date, Date],
    "browser", 9
  );
}

export async function getOS(db: SupabaseClient, params: StatsParams) {
  return getSessionBreakdown(
    db, params.siteId,
    ...Object.values(getRange(params)) as [Date, Date],
    "os", 9
  );
}

export async function getDevices(db: SupabaseClient, params: StatsParams) {
  return getSessionBreakdown(
    db, params.siteId,
    ...Object.values(getRange(params)) as [Date, Date],
    "device_type", 9
  );
}

// ─── Goals / Conversions ───
export async function getConversions(db: SupabaseClient, params: StatsParams) {
  const { from, to } = getRange(params);

  // Get goals for this site
  const { data: goals } = await db
    .from("goals")
    .select("*")
    .eq("site_id", params.siteId);

  if (!goals?.length) return [];

  // Get total visitors for CR calculation
  const { data: allEvents } = await db
    .from("events")
    .select("session_id")
    .eq("site_id", params.siteId)
    .eq("name", "pageview")
    .gte("timestamp", from.toISOString())
    .lte("timestamp", to.toISOString());

  const totalVisitors = new Set(allEvents?.map((e: any) => e.session_id) || []).size;

  const results = await Promise.all(
    goals.map(async (goal: any) => {
      let query = db
        .from("events")
        .select("session_id, id")
        .eq("site_id", params.siteId)
        .gte("timestamp", from.toISOString())
        .lte("timestamp", to.toISOString());

      if (goal.event_name) {
        query = query.eq("name", goal.event_name);
      } else if (goal.page_path) {
        query = query.eq("name", "pageview").like("pathname", goal.page_path.replace("*", "%"));
      }

      const { data: events } = await query;
      if (!events?.length) return null;

      const uniques = new Set(events.map((e: any) => e.session_id)).size;
      const total = events.length;
      const cr = totalVisitors > 0 ? +((uniques / totalVisitors) * 100).toFixed(1) : 0;

      return {
        name: goal.display_name || goal.event_name || `Visit ${goal.page_path}`,
        uniques,
        total,
        cr,
      };
    })
  );

  return results.filter(Boolean).sort((a: any, b: any) => b.uniques - a.uniques);
}

// ═══ Internal Helpers ═══

function getRange(params: StatsParams) {
  if (params.from && params.to) {
    return { from: new Date(params.from), to: new Date(params.to) };
  }
  return periodToDateRange(params.period);
}

function getInterval(period: Period): string {
  switch (period) {
    case "realtime": return "minute";
    case "day": return "hour";
    case "7d": return "day";
    case "30d": return "day";
    case "month": return "day";
    case "6mo": return "week";
    case "12mo": return "month";
    default: return "hour";
  }
}

function buildStat(metric: string, name: string, current: number, previous: number) {
  let change: number | null = null;
  if (previous > 0) {
    change = Math.round(((current - previous) / previous) * 100);
  } else if (current > 0) {
    change = 100;
  }

  return { metric, name, value: current, change, graphable: true };
}

async function getMetricsForRange(db: SupabaseClient, siteId: string, from: Date, to: Date) {
  const [eventsRes, sessionsRes] = await Promise.all([
    db.from("events")
      .select("session_id, id")
      .eq("site_id", siteId)
      .eq("name", "pageview")
      .gte("timestamp", from.toISOString())
      .lte("timestamp", to.toISOString()),
    db.from("sessions")
      .select("id, is_bounce, duration, pageviews")
      .eq("site_id", siteId)
      .gte("started_at", from.toISOString())
      .lte("started_at", to.toISOString()),
  ]);

  const events = eventsRes.data || [];
  const sessions = sessionsRes.data || [];

  return {
    visitors: new Set(events.map((e: any) => e.session_id)).size,
    visits: sessions.length,
    pageviews: events.length,
    bounces: sessions.filter((s: any) => s.is_bounce).length,
    totalDuration: sessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0),
  };
}

async function getCurrentVisitors(db: SupabaseClient, siteId: string) {
  const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
  const { data } = await db
    .from("events")
    .select("session_id")
    .eq("site_id", siteId)
    .eq("name", "pageview")
    .gte("timestamp", fiveMinAgo.toISOString());

  return new Set(data?.map((e: any) => e.session_id) || []).size;
}

async function getSessionBreakdown(
  db: SupabaseClient, siteId: string, from: Date, to: Date, column: string, limit: number
) {
  const { data: sessions } = await db
    .from("sessions")
    .select(`${column}, id`)
    .eq("site_id", siteId)
    .gte("started_at", from.toISOString())
    .lte("started_at", to.toISOString())
    .not(column, "is", null);

  if (!sessions?.length) return [];

  const counts: Record<string, number> = {};
  sessions.forEach((s: any) => {
    const val = s[column] || "(not set)";
    counts[val] = (counts[val] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([name, visitors]) => ({ name, visitors }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, limit);
}

async function getEventBreakdown(
  db: SupabaseClient, siteId: string, from: Date, to: Date, column: string, limit: number
) {
  const { data: events } = await db
    .from("events")
    .select(`${column}, session_id`)
    .eq("site_id", siteId)
    .eq("name", "pageview")
    .gte("timestamp", from.toISOString())
    .lte("timestamp", to.toISOString())
    .not(column, "is", null);

  if (!events?.length) return [];

  const counts: Record<string, Set<string>> = {};
  events.forEach((e: any) => {
    const val = e[column] || "(not set)";
    if (!counts[val]) counts[val] = new Set();
    counts[val].add(e.session_id);
  });

  return Object.entries(counts)
    .map(([name, sessions]) => ({ name, visitors: sessions.size }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, limit);
}

function getPropertyConfig(property: string) {
  const map: Record<string, { table: string; column: string }> = {
    source: { table: "sessions", column: "referrer_source" },
    browser: { table: "sessions", column: "browser" },
    os: { table: "sessions", column: "os" },
    device: { table: "sessions", column: "device_type" },
    country: { table: "sessions", column: "country_code" },
    region: { table: "sessions", column: "region" },
    city: { table: "sessions", column: "city" },
    page: { table: "events", column: "pathname" },
    entry_page: { table: "sessions", column: "entry_page" },
    exit_page: { table: "sessions", column: "exit_page" },
  };
  return map[property] || { table: "events", column: property };
}

function bucketize(events: any[], from: Date, to: Date, interval: string) {
  const buckets: { label: string; start: Date; end: Date; events: any[] }[] = [];

  let current = new Date(from);
  while (current <= to) {
    const start = new Date(current);
    let end: Date;
    let label: string;

    switch (interval) {
      case "minute":
        end = new Date(current.getTime() + 60 * 1000);
        label = `${String(current.getHours()).padStart(2, "0")}:${String(current.getMinutes()).padStart(2, "0")}`;
        current = end;
        break;
      case "hour":
        end = new Date(current.getTime() + 60 * 60 * 1000);
        label = `${String(current.getHours()).padStart(2, "0")}:00`;
        current = end;
        break;
      case "day":
        end = new Date(current);
        end.setDate(end.getDate() + 1);
        label = `${current.getMonth() + 1}/${current.getDate()}`;
        current = end;
        break;
      case "week":
        end = new Date(current);
        end.setDate(end.getDate() + 7);
        label = `${current.getMonth() + 1}/${current.getDate()}`;
        current = end;
        break;
      case "month":
        end = new Date(current);
        end.setMonth(end.getMonth() + 1);
        label = `${current.toLocaleString("en", { month: "short" })}`;
        current = end;
        break;
      default:
        end = new Date(current.getTime() + 60 * 60 * 1000);
        label = `${String(current.getHours()).padStart(2, "0")}:00`;
        current = end;
    }

    const bucketEvents = events.filter((e: any) => {
      const t = new Date(e.timestamp);
      return t >= start && t < end;
    });

    buckets.push({ label, start, end, events: bucketEvents });
  }

  return buckets;
}
