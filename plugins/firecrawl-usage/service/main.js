import http from "node:http";

// Beta: built from Firecrawl's API reference and tested with mock data only.
// The key is only ever sent here. Redirects are refused so it cannot travel elsewhere.
const ENDPOINT = "https://api.firecrawl.dev/v2/team/credit-usage";
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const readUsage = async (key) => {
  if (!key) return { ok: false, configured: false, error: "Connect Firecrawl in OpenCode", usage: null };

  const response = await fetch(ENDPOINT, {
    headers: { authorization: `Bearer ${key}` },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const error = response.status === 401 ? "Firecrawl rejected the key" : `Firecrawl answered HTTP ${response.status}`;
    return { ok: false, configured: true, error, usage: null };
  }

  const { data } = await response.json();
  const remaining = data?.remainingCredits;
  const plan = data?.planCredits;
  if (!Number.isFinite(remaining)) throw new Error("Firecrawl answered without a credit count");

  // Coupons and pay-as-you-go can put the balance above the plan: no percentage then.
  const usedPercent = plan > 0 && remaining <= plan ? Math.min(100, Math.round(((plan - remaining) / plan) * 1000) / 10) : null;
  const periodEnd = Date.parse(data.billingPeriodEnd);
  return {
    ok: true,
    configured: true,
    usage: {
      windows: {
        Credits: {
          usedPercent,
          windowSeconds: null,
          resetAt: Number.isFinite(periodEnd) ? periodEnd : null,
          valueLabel: `${compact.format(remaining)} credits left`,
        },
      },
    },
  };
};

const readBody = async (request) => {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 100_000) throw new Error("Request too large");
  }
  return JSON.parse(body);
};

const token = process.env.OPENCHAMBER_SERVICE_TOKEN;
const port = Number(process.env.OPENCHAMBER_SERVICE_PORT);

http
  .createServer(async (request, response) => {
    const send = (status, body) => {
      response.writeHead(status, { "content-type": "application/json" });
      response.end(JSON.stringify(body));
    };
    if (request.headers.authorization !== `Bearer ${token}`) return send(401, { error: "unauthorized" });
    if (request.url === "/health") return send(200, { ok: true });
    if (request.method !== "POST" || request.url !== "/quota") return send(404, { error: "not found" });
    try {
      const { input } = await readBody(request);
      send(200, { ok: true, data: await readUsage(input?.credentials?.firecrawl?.key) });
    } catch (error) {
      send(200, { ok: false, error: { message: String(error.message).slice(0, 2000) } });
    }
  })
  .listen(port, "127.0.0.1");
