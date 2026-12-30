import http from "node:http";

// The key is only ever sent here. Redirects are refused so it cannot travel elsewhere.
const ENDPOINT = "https://api.elevenlabs.io/v1/user/subscription";
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const readUsage = async (key) => {
  if (!key) return { ok: false, configured: false, error: "Connect ElevenLabs in OpenCode", usage: null };

  const response = await fetch(ENDPOINT, {
    headers: { "xi-api-key": key },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const error =
      response.status === 401
        ? "ElevenLabs rejected the key. A restricted key needs permission to read the user."
        : `ElevenLabs answered HTTP ${response.status}`;
    return { ok: false, configured: true, error, usage: null };
  }

  const data = await response.json();
  const used = data.character_count;
  const limit = data.character_limit;
  if (!Number.isFinite(used) || !Number.isFinite(limit)) {
    throw new Error("ElevenLabs answered without credit counts");
  }
  return {
    ok: true,
    configured: true,
    planLabel: data.tier ?? null,
    usage: {
      windows: {
        Credits: {
          usedPercent: limit > 0 ? Math.round((used / limit) * 1000) / 10 : null,
          windowSeconds: null,
          resetAt: data.next_character_count_reset_unix ? data.next_character_count_reset_unix * 1000 : null,
          valueLabel: `${compact.format(used)} / ${compact.format(limit)} credits`,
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
      send(200, { ok: true, data: await readUsage(input?.credentials?.elevenlabs?.key) });
    } catch (error) {
      send(200, { ok: false, error: { message: String(error.message).slice(0, 2000) } });
    }
  })
  .listen(port, "127.0.0.1");
