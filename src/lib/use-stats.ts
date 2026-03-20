"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useDashboard, type Filter } from "./dashboard-context";

interface Opts { domain: string; share?: string }

export function useStats(type: string, opts: Opts, extra?: Record<string, string>) {
  const { period, filters, comparison, realtimeTick } = useDashboard();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevData = useRef<any>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({
      domain: opts.domain, type, period,
      tz: "Asia/Kolkata",
      ...extra,
    });
    if (opts.share) params.set("share", opts.share);
    if (comparison) params.set("comparison", "true");
    // Add filters
    if (filters.length > 0) {
      params.set("filters", JSON.stringify(filters.map((f) => ({ key: f.key, value: f.value }))));
    }
    try {
      const res = await fetch(`/api/stats?${params}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      prevData.current = json;
      setData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [type, opts.domain, opts.share, period, comparison, JSON.stringify(filters), JSON.stringify(extra), realtimeTick]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data: data ?? prevData.current, loading, error, refetch: fetchData };
}
