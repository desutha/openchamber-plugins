// Run with: node --test tests/*.test.mjs   (no dependencies, no network, no real keys)
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import net from "node:net";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);

const freePort = () =>
  new Promise((resolve) => {
    const server = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

const ask = async (plugin, { url, body, status, key = "test-key" }) => {
  const port = await freePort();
  const child = spawn(
    process.execPath,
    ["--import", new URL("tests/mock-fetch.mjs", root).href, fileURLToPath(new URL(`plugins/${plugin}-usage/service/main.js`, root))],
    {
      env: {
        OPENCHAMBER_SERVICE_PORT: String(port),
        OPENCHAMBER_SERVICE_TOKEN: "t",
        MOCK_URL: url,
        MOCK_BODY: JSON.stringify(body ?? {}),
        MOCK_STATUS: String(status ?? 200),
      },
      stdio: "inherit",
    },
  );
  try {
    for (let attempt = 0; attempt < 50; attempt++) {
      const ready = await fetch(`http://127.0.0.1:${port}/health`, { headers: { authorization: "Bearer t" } }).catch(() => null);
      if (ready?.ok) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const response = await fetch(`http://127.0.0.1:${port}/quota`, {
      method: "POST",
      headers: { authorization: "Bearer t" },
      body: JSON.stringify({ input: { credentials: key ? { [plugin]: { type: "key", key } } : {} } }),
    });
    return await response.json();
  } finally {
    child.kill();
  }
};

const TAVILY = "https://api.tavily.com/usage";
const FIRECRAWL = "https://api.firecrawl.dev/v2/team/credit-usage";
const ELEVENLABS = "https://api.elevenlabs.io/v1/user/subscription";

test("tavily: plan, pay-as-you-go and key windows", async () => {
  const { data } = await ask("tavily", {
    url: TAVILY,
    body: {
      key: { usage: 150, limit: null },
      account: { current_plan: "Bootstrap", plan_usage: 500, plan_limit: 15000, paygo_usage: 25, paygo_limit: 100 },
    },
  });
  assert.equal(data.planLabel, "Bootstrap");
  assert.equal(data.usage.windows.Plan.usedPercent, 3.3);
  assert.equal(data.usage.windows["Pay-as-you-go"].usedPercent, 25);
  assert.equal(data.usage.windows["This key"].usedPercent, null);
});

test("firecrawl: percentage and reset date", async () => {
  const { data } = await ask("firecrawl", {
    url: FIRECRAWL,
    body: { success: true, data: { remainingCredits: 750, planCredits: 1000, billingPeriodEnd: "2027-01-31T23:59:59Z" } },
  });
  assert.equal(data.usage.windows.Credits.usedPercent, 25);
  assert.equal(data.usage.windows.Credits.resetAt, Date.parse("2027-01-31T23:59:59Z"));
});

test("firecrawl: balance above the plan has no percentage", async () => {
  const { data } = await ask("firecrawl", {
    url: FIRECRAWL,
    body: { success: true, data: { remainingCredits: 1500, planCredits: 1000, billingPeriodEnd: null } },
  });
  assert.equal(data.usage.windows.Credits.usedPercent, null);
  assert.equal(data.usage.windows.Credits.resetAt, null);
});

test("elevenlabs: credits used", async () => {
  const { data } = await ask("elevenlabs", {
    url: ELEVENLABS,
    body: { tier: "starter", character_count: 1000, character_limit: 10000 },
  });
  assert.equal(data.usage.windows.Credits.usedPercent, 10);
});

for (const [plugin, url] of [["tavily", TAVILY], ["firecrawl", FIRECRAWL], ["elevenlabs", ELEVENLABS]]) {
  test(`${plugin}: rejected key and missing key`, async () => {
    const rejected = await ask(plugin, { url, status: 401 });
    assert.equal(rejected.data.ok, false);
    assert.match(rejected.data.error, /rejected the key/);
    const missing = await ask(plugin, { url, key: null });
    assert.equal(missing.data.configured, false);
  });
}
