<div align="center">

<img src="assets/banner.svg" alt="OpenChamber Plugins: see your AI fuel gauge before the tank is empty" width="100%">

<br>

![License](https://img.shields.io/badge/license-MIT-22d3ee?style=for-the-badge&labelColor=0b1224)
![OpenChamber](https://img.shields.io/badge/OpenChamber-%E2%89%A5%202.12-a855f7?style=for-the-badge&labelColor=0b1224)
![Dependencies](https://img.shields.io/badge/dependencies-zero-4ade80?style=for-the-badge&labelColor=0b1224)
![Telemetry](https://img.shields.io/badge/telemetry-none-e879f9?style=for-the-badge&labelColor=0b1224)

**Small plugins that put more of your AI usage into the [OpenChamber](https://github.com/openchamber/openchamber) Usage panel.**<br>
Because "why did the model stop answering?" is a bad way to learn about quotas.

[Plugins](#-the-crew) · [Install](#-launch-sequence) · [Privacy](#-what-it-touches) · [Troubleshooting](#-houston-we-have-a-problem) · [Support](#-fuel-the-ship)

</div>

---

## 🛰 The crew

| Plugin | What you see | Where the numbers come from | Honesty level |
|---|---|---|---|
| ⚡ **[Muse](plugins/muse-usage)** | Allowance used (current window and 7 days) with reset times | The official `muse usage --json` command | Straight from Muse |
| 🎙 **[ElevenLabs](plugins/elevenlabs-usage)** | Credits used out of your limit, with the reset date | ElevenLabs' official subscription endpoint | Straight from ElevenLabs |
| 🔎 **[Tavily](plugins/tavily-usage)** `beta` | Plan, pay-as-you-go and key credits used | Tavily's official usage endpoint | **Tested with mock data only** |
| 🔥 **[Firecrawl](plugins/firecrawl-usage)** `beta` | Credits left, with the reset date | Firecrawl's official credit endpoint | **Tested with mock data only** |
| 🧮 **[ModelArk](plugins/modelark-usage)** | Spend over 1 day, a week and 30 days | OpenCode's local database, read only | **An estimate**, not your invoice |

<div align="center">

<img src="assets/panel.svg" alt="Muse, ElevenLabs and ModelArk in the OpenChamber Usage panel" width="420">

<sub>Muse, ElevenLabs and ModelArk in the Usage panel (example numbers)</sub>

</div>

## 🚀 Launch sequence

**You need**

- OpenChamber **2.12** or newer
- macOS or Linux
- For Muse: Muse Code installed at `~/.local/bin/muse` and signed in
- For ElevenLabs: ElevenLabs connected in OpenCode. A restricted API key needs permission to read the user
- For Tavily or Firecrawl: the provider connected in OpenCode with `/connect` (an environment variable alone is not passed to plugins)
- For ModelArk: `sqlite3` at `/usr/bin/sqlite3`, and BytePlus ModelArk used through OpenCode

**1. Copy a plugin address**

| Plugin | Address |
|---|---|
| Muse | `https://github.com/desutha/openchamber-muse-usage` |
| ElevenLabs | `https://github.com/desutha/openchamber-elevenlabs-usage` |
| ModelArk | `https://github.com/desutha/openchamber-modelark-usage` |

**2. Dock it**

In OpenChamber, open **Settings → Extensions**, paste the address into **Folder, ZIP, or URL** and choose **Add**. Installed this way, a plugin can update itself.

**Tavily** and **Firecrawl** are still in beta and have no address of their own yet. Clone this repository and add their folder instead:

```bash
git clone https://github.com/desutha/openchamber-plugins.git
```

**3. Grant clearance**

Read what the plugin asks for, then press **Allow and enable**.

**4. Put it on the panel**

Open **Settings → Usage**, pick the new provider and switch on **Show in work status panel**. If you have arranged the panel before, new providers stay hidden until you do this.

**5. Arrange your dashboard**

Drag the rows in the Usage panel into the order you like.

> 💡 Each folder under `plugins/` is its own extension. Install one, or collect them all.

## 🔐 What it touches

Your quota is your business. So here is the whole story:

| Plugin | What it does | Gets your API key? | Network calls by the plugin |
|---|---|---|---|
| Muse | Runs `muse usage --json` | No | None (the Muse CLI talks to Meta) |
| ElevenLabs | One `GET` for your credit counts | **Yes**, ElevenLabs only | `api.elevenlabs.io` |
| Tavily | One `GET` for your credit usage | **Yes**, Tavily only | `api.tavily.com` |
| Firecrawl | One `GET` for your team's credits | **Yes**, Firecrawl only | `api.firecrawl.dev` |
| ModelArk | Reads provider, cost and token counts from `opencode.db` with `sqlite3 -readonly` | No | None |

None of them writes anything.

About those keys: OpenChamber hands a plugin only its own provider's key, and only after you allow it. The key is used for that one request, redirects are refused, and it is never stored or logged.

Each plugin is a single short file under `plugins/<name>/service/main.js`. Read it before you trust it. That goes for any plugin, including these.

### About the ModelArk numbers

They are calculated from what OpenCode recorded, so:

- usage of the same API key **outside OpenCode** is not counted
- cost uses catalog prices, so your BytePlus bill may differ
- this is **spend**, not remaining quota or balance

## 🧯 Houston, we have a problem

| Symptom | Try this |
|---|---|
| `muse usage failed` | Run `muse usage` in a terminal. Sign in with `muse login` if needed. |
| `Could not read the OpenCode database` | Check that `~/.local/share/opencode/opencode.db` exists, then refresh. |
| `Tavily rejected the key` or `Firecrawl rejected the key` | Reconnect that provider in OpenCode. |
| `ElevenLabs rejected the key` | Give the key permission to read the user, or reconnect ElevenLabs in OpenCode. |
| ModelArk shows `$0.00 spent` | No ModelArk messages in that period. Your wallet is resting. |
| Plugin is allowed but not in the panel | **Settings → Usage** → pick it → **Show in work status panel**. |
| Plugin is not listed at all | Update OpenChamber, then check in **Settings → Extensions** that it is allowed. |

## 🧪 Beta testers wanted

**Tavily** and **Firecrawl** were built from their API references, and no real account has been near them yet. If you have one, you are the test pilot: install it, then [open an issue](https://github.com/desutha/openchamber-plugins/issues) saying whether the numbers match your dashboard. **Never paste your API key.**

## 🛠 Build your own

A usage plugin is just two files: a `package.json` that declares a `quota` contribution, and a tiny local service that answers `POST /quota`. Copy a plugin folder, swap in your provider, and you have a new gauge. Run the tests with `node --test tests/*.test.mjs`: no dependencies, no network, no real keys.

Ideas, bug reports and pull requests are welcome. Please base pull requests on the `dev` branch; `main` is what people install.

## ☕ Fuel the ship

These plugins are free and MIT licensed, and they stay that way.

If one of them saved you from a surprise "quota exceeded" at 2 a.m., and you feel like sending a coffee back, the hatch is open:

<div align="center">

[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-buy%20a%20coffee-ff5e5b?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/darmasutha)

A ⭐ on the repo or a bug report is just as appreciated, and costs exactly **$0.00 spent**.

</div>

---

<div align="center">

**MIT** © Darma Sutha · See [LICENSE](LICENSE)

<sub>Independent community project. Not affiliated with or endorsed by OpenChamber, OpenCode, Meta or BytePlus. Product names belong to their owners.</sub>

</div>
