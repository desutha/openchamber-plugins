# 🧮 ModelArk usage for OpenChamber

BytePlus ModelArk spend over 1 day, 7 days and 30 days. **An estimate from OpenCode's local records, not your invoice**: use of the same key outside OpenCode is not counted, cost uses catalog prices, and it is spend, not remaining balance.

It appears as its own card in the [OpenChamber](https://github.com/openchamber/openchamber) Usage panel.

## Install

You need OpenChamber **2.12** or newer on macOS or Linux, and `sqlite3` at `/usr/bin/sqlite3`, and ModelArk used through OpenCode.

1. Open **Settings → Extensions**, paste this into **Folder, ZIP, or URL** and choose **Add**:

   ```
   https://github.com/desutha/openchamber-modelark-usage
   ```

2. Read what the plugin asks for, then **Allow and enable**.
3. Open **Settings → Usage**, pick **ModelArk** and switch on **Show in work status panel**.

## What it touches

Reads provider, cost and token counts from `opencode.db` with `sqlite3 -readonly`. No API key, no network calls, writes nothing.

It is one short file, `service/main.js`. Read it before you trust it.

## Troubleshooting

`Could not read the OpenCode database`: check that `~/.local/share/opencode/opencode.db` exists. `$0.00` means no ModelArk messages in that period.

## Contributing

This repository is published from [openchamber-plugins](https://github.com/desutha/openchamber-plugins), which has more usage plugins. Please send issues and pull requests there.

If it saved you a surprise, you can [buy me a coffee](https://ko-fi.com/darmasutha). A ⭐ is just as welcome.

MIT © Darma Sutha. Independent community project, not affiliated with or endorsed by OpenChamber, OpenCode or BytePlus.
