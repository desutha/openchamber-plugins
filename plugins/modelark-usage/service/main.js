import { execFile } from "node:child_process";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const DATABASE = path.join(
  process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local/share"),
  "opencode/opencode.db",
);
const DAY = 86_400_000;
const PERIODS = { "1d": 1, "7d": 7, "30d": 30 };

const query = () => {
  const now = Date.now();
  const columns = Object.entries(PERIODS).flatMap(([name, days]) => {
    const inside = `time_created > ${now - days * DAY}`;
    return [
      `total(case when ${inside} then cost end) as cost_${name}`,
      `total(case when ${inside} then tokens end) as tokens_${name}`,
    ];
  });
  return `select ${columns.join(", ")} from (
    select time_created,
      json_extract(data, '$.cost') as cost,
      coalesce(json_extract(data, '$.tokens.input'), 0)
        + coalesce(json_extract(data, '$.tokens.output'), 0)
        + coalesce(json_extract(data, '$.tokens.reasoning'), 0) as tokens
    from session_message
    where time_created > ${now - 30 * DAY}
      and coalesce(json_extract(data, '$.model.providerID'), json_extract(data, '$.providerID')) = 'byteplus'
  )`;
};

const runQuery = () =>
  new Promise((resolve, reject) => {
    execFile(
      "/usr/bin/sqlite3",
      ["-readonly", "-json", DATABASE, query()],
      { timeout: 15_000 },
      (error, stdout) => {
        if (error) return reject(new Error(`Could not read the OpenCode database: ${error.message}`));
        resolve(JSON.parse(stdout)[0]);
      },
    );
  });

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const readUsage = async () => {
  const row = await runQuery();
  const windows = {};
  for (const [name, days] of Object.entries(PERIODS)) {
    const spent = row[`cost_${name}`];
    windows[name] = {
      usedPercent: null,
      windowSeconds: (days * DAY) / 1000,
      resetAt: null,
      valueLabel: `≈$${spent.toFixed(2)} · ${compact.format(row[`tokens_${name}`])} tok`,
      value: { kind: "spend", spent, limit: null },
    };
  }
  return { ok: true, configured: true, planLabel: "Estimate, OpenCode only", usage: { windows } };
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
    request.resume();
    try {
      send(200, { ok: true, data: await readUsage() });
    } catch (error) {
      send(200, { ok: false, error: { message: String(error.message).slice(0, 2000) } });
    }
  })
  .listen(port, "127.0.0.1");
