import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

// GET /api/sites - List user's sites
export async function GET() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: sites, error } = await supabase
    .from("sites")
    .select("*, shared_links(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(sites);
}

// POST /api/sites - Create a new site
export async function POST(request: NextRequest) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { domain, timezone = "UTC" } = body;

  if (!domain) {
    return NextResponse.json({ error: "Domain is required" }, { status: 400 });
  }

  // Clean domain (remove protocol, paths, etc)
  const cleanDomain = domain
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "")
    .toLowerCase()
    .trim();

  // Check if domain already exists
  const { data: existing } = await supabase
    .from("sites")
    .select("id")
    .eq("domain", cleanDomain)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Site already exists" }, { status: 409 });
  }

  const { data: site, error } = await supabase
    .from("sites")
    .insert({
      domain: cleanDomain,
      timezone,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(site, { status: 201 });
}

// DELETE /api/sites?id=xxx - Delete a site
export async function DELETE(request: NextRequest) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get("id");

  if (!siteId) {
    return NextResponse.json({ error: "Site ID required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("sites")
    .delete()
    .eq("id", siteId)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// PATCH /api/sites - Update site or create shared link
export async function PATCH(request: NextRequest) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { siteId, action, ...rest } = body;

  if (action === "create_shared_link") {
    const slug = Math.random().toString(36).substring(2, 10);
    const { data, error } = await supabase
      .from("shared_links")
      .insert({
        site_id: siteId,
        slug,
        name: rest.name || "Shared Dashboard",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  }

  if (action === "toggle_public") {
    const { data, error } = await supabase
      .from("sites")
      .update({ public: rest.public })
      .eq("id", siteId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
