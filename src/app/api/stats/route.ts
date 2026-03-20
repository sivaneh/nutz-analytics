import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase, createAdminClient } from "@/lib/supabase/server";
import * as stats from "@/lib/stats";
import type { Period } from "@/lib/format";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get("domain");
  const type = searchParams.get("type") || "top-stats";
  const period = (searchParams.get("period") || "day") as Period;
  const metric = searchParams.get("metric") || "visitors";
  const pageType = searchParams.get("pageType") || "pages";
  const shareSlug = searchParams.get("share");

  if (!domain) {
    return NextResponse.json({ error: "Missing domain" }, { status: 400 });
  }

  // Determine which client to use - shared link uses admin client
  let siteId: string | null = null;

  if (shareSlug) {
    const admin = createAdminClient();
    const { data: link } = await admin
      .from("shared_links")
      .select("site_id")
      .eq("slug", shareSlug)
      .single();

    if (!link) {
      return NextResponse.json({ error: "Invalid share link" }, { status: 403 });
    }
    siteId = link.site_id;
  } else {
    // Authenticated user
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: site } = await supabase
      .from("sites")
      .select("id")
      .eq("domain", domain)
      .single();

    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }
    siteId = site.id;
  }

  if (!siteId) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  // Use admin client for all queries (bypasses RLS for performance)
  const db = createAdminClient();
  const params = { siteId, period };

  try {
    let data: any;

    switch (type) {
      case "top-stats":
        data = await stats.getTopStats(db, params);
        break;

      case "main-graph":
        data = await stats.getMainGraph(db, { ...params, metric });
        break;

      case "sources":
        data = await stats.getSources(db, params);
        break;

      case "pages":
        data = await stats.getPages(db, { ...params, type: pageType });
        break;

      case "countries":
        data = await stats.getCountries(db, params);
        break;

      case "browsers":
        data = await stats.getBrowsers(db, params);
        break;

      case "os":
        data = await stats.getOS(db, params);
        break;

      case "devices":
        data = await stats.getDevices(db, params);
        break;

      case "conversions":
        data = await stats.getConversions(db, params);
        break;

      default:
        data = { error: "Unknown stat type" };
    }

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("Stats error:", err);
    return NextResponse.json({ error: "Query failed" }, { status: 500 });
  }
}
