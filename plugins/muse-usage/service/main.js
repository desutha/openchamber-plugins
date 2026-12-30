import { execFile } from "node:child_process";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const MUSE = path.join(os.homedir(), ".local/bin/muse");

const museUsage = () =>
  new Promise((resolve, reject) => {
    execFile(MUSE, ["usage", "--json"], { timeout: 15_000 }, (error, stdout) => {
      if (error) return reject(new Error(`muse usage failed: ${error.message}`));
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error("muse usage did not answer with JSON"));
      }
    });
  });

const toWindow = (source, windowSeconds) => ({
  usedPercent: source.usedPercent ?? null,
  windowSeconds,
  resetAt: source.resetsAtMs ?? null,
});

const readUsage = async () => {
  const { allowance, reason, hint } = await museUsage();
  if (!allowance) {
    return { ok: false, configured: true, error: hint || reason || "Muse reported no allowance", usage: null };
  }
  const windows = {};
  if (allowance.window) windows.Window = toWindow(allowance.window, null);
  if (allowance.weekly) windows["7d"] = toWindow(allowance.weekly, 604_800);
  return { ok: true, configured: true, planLabel: allowance.tier ?? null, usage: { windows } };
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
