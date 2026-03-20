import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getRefSource, getScreenSize } from "@/lib/referrer";

// Lightweight UA parser (avoid heavy deps on the edge)
function parseUA(ua: string) {
  const browser = (() => {
    if (/Edg\//i.test(ua)) return { name: "Microsoft Edge", version: ua.match(/Edg\/([\d.]+)/)?.[1] };
    if (/OPR\//i.test(ua)) return { name: "Opera", version: ua.match(/OPR\/([\d.]+)/)?.[1] };
    if (/SamsungBrowser/i.test(ua)) return { name: "Samsung Browser", version: ua.match(/SamsungBrowser\/([\d.]+)/)?.[1] };
    if (/Brave/i.test(ua)) return { name: "Brave", version: ua.match(/Brave\/([\d.]+)/)?.[1] || "1.0" };
    if (/Firefox/i.test(ua)) return { name: "Firefox", version: ua.match(/Firefox\/([\d.]+)/)?.[1] };
    if (/CriOS/i.test(ua)) return { name: "Chrome", version: ua.match(/CriOS\/([\d.]+)/)?.[1] };
    if (/Chrome/i.test(ua)) return { name: "Chrome", version: ua.match(/Chrome\/([\d.]+)/)?.[1] };
    if (/Safari/i.test(ua)) return { name: "Safari", version: ua.match(/Version\/([\d.]+)/)?.[1] };
    return { name: "(not set)", version: null };
  })();

  const os = (() => {
    if (/Windows NT/i.test(ua)) return { name: "Windows", version: ua.match(/Windows NT ([\d.]+)/)?.[1] };
    if (/Mac OS X/i.test(ua)) return { name: "Mac", version: ua.match(/Mac OS X ([\d_.]+)/)?.[1]?.replace(/_/g, ".") };
    if (/iPhone|iPad/i.test(ua)) return { name: "iOS", version: ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, ".") };
    if (/Android/i.test(ua)) return { name: "Android", version: ua.match(/Android ([\d.]+)/)?.[1] };
    if (/Linux/i.test(ua)) return { name: "GNU/Linux", version: null };
    if (/CrOS/i.test(ua)) return { name: "Chrome OS", version: null };
    return { name: "(not set)", version: null };
  })();

  const deviceType = (() => {
    if (/tablet|ipad/i.test(ua)) return "Tablet";
    if (/mobile|iphone|android.*mobile/i.test(ua)) return "Mobile";
    return "Desktop";
  })();

  return { browser, os, deviceType };
}

// CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      n: eventName,
      u: url,
      d: domain,
      r: referrer,
      sid: sessionId,
      p: props,
      w: screenWidth,
    } = body;

    if (!domain || !eventName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = createAdminClient();

    // Resolve site
    const { data: site } = await db
      .from("sites")
      .select("id")
      .eq("domain", domain)
      .single();

    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    // Parse URL
    let pathname = "/";
    let hostname = domain;
    try {
      const parsed = new URL(url);
      pathname = parsed.pathname;
      hostname = parsed.hostname;
    } catch {}

    // Parse user agent
    const ua = request.headers.get("user-agent") || "";
    const { browser, os, deviceType } = parseUA(ua);

    // Get referrer source
    const refSource = getRefSource(referrer);

    // Get geo from Vercel headers (free on Vercel)
    const country = request.headers.get("x-vercel-ip-country") || null;
    const region = request.headers.get("x-vercel-ip-country-region") || null;
    const city = request.headers.get("x-vercel-ip-city") || null;

    const screenSize = getScreenSize(screenWidth);

    // ── Insert event ──
    const eventData: Record<string, any> = {
      site_id: site.id,
      session_id: sessionId || "anon_" + Math.random().toString(36).substring(2),
      name: eventName,
      pathname,
      hostname,
      url,
      referrer: referrer || null,
      referrer_source: refSource,
      country_code: country,
      region,
      city: city ? decodeURIComponent(city) : null,
      browser: browser.name,
      browser_version: browser.version,
      os: os.name,
      os_version: os.version,
      device_type: deviceType,
      screen_size: screenSize,
      timestamp: new Date().toISOString(),
    };

    // Handle engagement events
    if (eventName === "engagement" && props) {
      eventData.scroll_depth = props.sd || null;
      eventData.engagement_time = props.e || 0;
    }

    if (props && eventName !== "engagement") {
      eventData.props = props;
    }

    await db.from("events").insert(eventData);

    // ── Upsert session ──
    if (eventName === "pageview") {
      const { data: existingSession } = await db
        .from("sessions")
        .select("*")
        .eq("id", eventData.session_id)
        .single();

      if (existingSession) {
        // Update existing session
        const duration = Math.round(
          (Date.now() - new Date(existingSession.started_at).getTime()) / 1000
        );
        await db
          .from("sessions")
          .update({
            exit_page: pathname,
            pageviews: (existingSession.pageviews || 1) + 1,
            events: (existingSession.events || 1) + 1,
            duration,
            is_bounce: false,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingSession.id);
      } else {
        // Create new session
        await db.from("sessions").insert({
          id: eventData.session_id,
          site_id: site.id,
          entry_page: pathname,
          exit_page: pathname,
          referrer: referrer || null,
          referrer_source: refSource,
          country_code: country,
          region,
          city: city ? decodeURIComponent(city) : null,
          browser: browser.name,
          browser_version: browser.version,
          os: os.name,
          os_version: os.version,
          device_type: deviceType,
          screen_size: screenSize,
          pageviews: 1,
          events: 1,
          duration: 0,
          is_bounce: true,
          started_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
    }

    return new NextResponse("ok", {
      status: 202,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  } catch (err: any) {
    console.error("Event ingestion error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
