# Releasing

- This repository is the source. `openchamber-{muse,elevenlabs,modelark}-usage` are published copies; change code here, never there.
- One repository per plugin because OpenChamber installs a URL only when `package.json` is at its root.
- Work on `dev`. `main` is production. Push or merge only when the owner asks.
- To release: bump `version` in the plugin's `package.json`, merge to `main`, run `scripts/publish.sh <name>`.
- Tavily and Firecrawl stay `beta` without their own repository until tested with a real account.
