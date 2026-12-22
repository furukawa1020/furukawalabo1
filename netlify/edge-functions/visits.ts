// Netlify Edge Function: Self-hosted persistent visitor counter using Netlify Blobs
// Mounted at /_visits — zero dependency on fragile third-party counter APIs.

import type { Context } from "https://edge.netlify.com";
import { getStore } from "https://esm.sh/@netlify/blobs@8.1.0";

const STORE_NAME = "furukawalab-stats";
const KEY_NAME = "visitor_count";

async function trySeedFromLegacyCounter(): Promise<number> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch("https://api.counterapi.dev/v1/furukawalab-site/visits", {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const n = Number(data?.count ?? data?.value ?? 0);
      if (Number.isFinite(n) && n > 0) return n;
    }
  } catch {
    // Legacy API unavailable — start cleanly from baseline
  }
  return 0;
}

export default async function handler(req: Request, _context: Context) {
  const headers = {
    "content-type": "application/json;charset=UTF-8",
    "cache-control": "no-store, no-cache, must-revalidate",
    "access-control-allow-origin": "*",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  try {
    const store = getStore(STORE_NAME);
    const raw = await store.get(KEY_NAME);

    let current = 0;
    if (raw === null) {
      current = await trySeedFromLegacyCounter();
    } else {
      const parsed = Number(raw);
      current = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    }

    const url = new URL(req.url);
    const readonly = url.searchParams.get("readonly") === "1";
    const next = readonly ? current : current + 1;

    if (!readonly) {
      await store.set(KEY_NAME, String(next));
    }

    return new Response(JSON.stringify({ count: next, source: "netlify-blobs" }), {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error("Visitor counter error:", err);
    return new Response(
      JSON.stringify({ error: "counter_unavailable", count: null }),
      { status: 500, headers },
    );
  }
}
