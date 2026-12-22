// =========================================================
// Cookie Robux v4.0 — Global Analytics Cloudflare Worker
// Free tier: 100,000 requests/day + Cloudflare KV
//
// SETUP (2 minutes):
// 1. Cloudflare Dashboard -> Workers & Pages -> Create Worker -> paste this code.
// 2. Storage & Databases -> KV -> Create Namespace named "ANALYTICS_KV".
// 3. Worker Settings -> Bindings -> Add KV Namespace binding:
//      Variable name: ANALYTICS_KV  |  KV Namespace: ANALYTICS_KV
// 4. Copy your Worker URL (e.g. https://cookie-analytics.yourname.workers.dev)
//    and paste it into config.js -> analyticsEndpoint (or inside Admin -> Publish).
// =========================================================

const ADMIN_PASS = "Mango@1234";
const KV_KEY = "cookie_robux_global_stats_v4";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Admin-Pass",
};

function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

function emptyStats() {
  return {
    total: 0,
    uniqueIds: [],
    byDate: {},
    countries: {},
    devices: { Desktop: 0, Mobile: 0 },
    browsers: {},
    recent: [],
    calcDemand: {
      methods: { gamepass: 0, account: 0, group: 0 },
      buckets: { "<50K": 0, "50K-99K": 0, "100K-199K": 0, "200K-349K": 0, "350K+": 0 },
      combos: {},
    },
    clicks: {
      mm: {},
      group: 0,
      copyOrder: 0,
      byCountry: {},
    },
  };
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (!env.ANALYTICS_KV) {
      return jsonResp({ error: "ANALYTICS_KV binding not configured" }, 500);
    }

    // GET /stats — Admin-only global stats
    if (request.method === "GET" && (path === "/stats" || path === "/")) {
      const pass = request.headers.get("X-Admin-Pass") || "";
      if (pass !== ADMIN_PASS) {
        return jsonResp({ error: "Unauthorized" }, 401);
      }
      const raw = await env.ANALYTICS_KV.get(KV_KEY);
      return jsonResp(raw ? JSON.parse(raw) : emptyStats());
    }

    // POST /clear — Admin-only reset
    if (request.method === "POST" && path === "/clear") {
      const pass = request.headers.get("X-Admin-Pass") || "";
      if (pass !== ADMIN_PASS) {
        return jsonResp({ error: "Unauthorized" }, 401);
      }
      await env.ANALYTICS_KV.put(KV_KEY, JSON.stringify(emptyStats()));
      return jsonResp({ ok: true });
    }

    // POST /track — Public lightweight event ingestion
    if (request.method === "POST" && (path === "/track" || path === "/")) {
      let body = {};
      try {
        body = await request.json();
      } catch (_) {
        return jsonResp({ error: "Invalid JSON" }, 400);
      }

      const raw = await env.ANALYTICS_KV.get(KV_KEY);
      const stats = raw ? { ...emptyStats(), ...JSON.parse(raw) } : emptyStats();

      const cfCountry = (request.cf && request.cf.country) ? String(request.cf.country).toUpperCase() : "UN";
      const countryCode = (body.countryCode && body.countryCode !== "UN") ? String(body.countryCode).toUpperCase() : cfCountry;
      const countryName = body.countryName || countryCode;
      const today = new Date().toISOString().slice(0, 10);
      const type = body.type || "visit";

      if (type === "visit") {
        stats.total = (stats.total || 0) + 1;
        if (body.vid && !stats.uniqueIds.includes(body.vid)) {
          stats.uniqueIds.push(body.vid);
          if (stats.uniqueIds.length > 5000) stats.uniqueIds = stats.uniqueIds.slice(-5000);
        }
        stats.byDate[today] = (stats.byDate[today] || 0) + 1;

        if (!stats.countries[countryCode]) {
          stats.countries[countryCode] = { name: countryName, count: 0 };
        }
        stats.countries[countryCode].count += 1;

        const dev = body.device === "Mobile" ? "Mobile" : "Desktop";
        stats.devices[dev] = (stats.devices[dev] || 0) + 1;

        const br = String(body.browser || "Other").slice(0, 24);
        stats.browsers[br] = (stats.browsers[br] || 0) + 1;

        stats.recent.unshift({
          ts: new Date().toISOString(),
          code: countryCode,
          name: countryName,
          device: dev,
          browser: br,
        });
        stats.recent = stats.recent.slice(0, 40);
      } else if (type === "calc") {
        const m = ["gamepass", "account", "group"].includes(body.method) ? body.method : "gamepass";
        const b = String(body.bucket || "50K-99K");
        stats.calcDemand.methods[m] = (stats.calcDemand.methods[m] || 0) + 1;
        stats.calcDemand.buckets[b] = (stats.calcDemand.buckets[b] || 0) + 1;
        const comboKey = `${b} ${m}`;
        stats.calcDemand.combos[comboKey] = (stats.calcDemand.combos[comboKey] || 0) + 1;
      } else if (type === "click") {
        const kind = body.kind || "other";
        if (kind === "mm") {
          const label = String(body.label || "MM").slice(0, 32);
          stats.clicks.mm[label] = (stats.clicks.mm[label] || 0) + 1;
        } else if (kind === "group") {
          stats.clicks.group = (stats.clicks.group || 0) + 1;
        } else if (kind === "copyOrder") {
          stats.clicks.copyOrder = (stats.clicks.copyOrder || 0) + 1;
        }
        stats.clicks.byCountry[countryCode] = (stats.clicks.byCountry[countryCode] || 0) + 1;
      }

      await env.ANALYTICS_KV.put(KV_KEY, JSON.stringify(stats));
      return jsonResp({ ok: true, country: countryCode });
    }

    return jsonResp({ error: "Not found" }, 404);
  },
};
