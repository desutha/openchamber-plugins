import http from "node:http";

// Beta: built from Tavily's API reference and tested with mock data only.
// The key is only ever sent here. Redirects are refused so it cannot travel elsewhere.
const ENDPOINT = "https://api.tavily.com/usage";
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

// A missing or null limit means unlimited: show the count without a percentage.
const toWindow = (used, limit) => ({
  usedPercent: limit > 0 ? Math.round((used / limit) * 1000) / 10 : null,
  windowSeconds: null,
  resetAt: null,
  valueLabel: limit > 0 ? `${compact.format(used)} / ${compact.format(limit)} credits` : `${compact.format(used)} credits used`,
});

const readUsage = async (key) => {
  if (!key) return { ok: false, configured: false, error: "Connect Tavily in OpenCode", usage: null };

  const response = await fetch(ENDPOINT, {
    headers: { authorization: `Bearer ${key}` },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const error = response.status === 401 ? "Tavily rejected the key" : `Tavily answered HTTP ${response.status}`;
    return { ok: false, configured: true, error, usage: null };
  }

  const { key: apiKey, account } = await response.json();
  const windows = {};
  if (Number.isFinite(account?.plan_usage)) windows.Plan = toWindow(account.plan_usage, account.plan_limit);
  if (account?.paygo_limit > 0) windows["Pay-as-you-go"] = toWindow(account.paygo_usage ?? 0, account.paygo_limit);
  if (Number.isFinite(apiKey?.usage)) windows["This key"] = toWindow(apiKey.usage, apiKey.limit);
  if (Object.keys(windows).length === 0) throw new Error("Tavily answered without usage counts");
  return { ok: true, configured: true, planLabel: account?.current_plan ?? null, usage: { windows } };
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
      send(200, { ok: true, data: await readUsage(input?.credentials?.tavily?.key) });
    } catch (error) {
      send(200, { ok: false, error: { message: String(error.message).slice(0, 2000) } });
    }
  })
  .listen(port, "127.0.0.1");
