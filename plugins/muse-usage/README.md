# ⚡ Muse usage for OpenChamber

Muse Code allowance for the current window and 7 days, with reset times, straight from the official `muse usage --json` command.

It appears as its own card in the [OpenChamber](https://github.com/openchamber/openchamber) Usage panel.

## Install

You need OpenChamber **2.12** or newer on macOS or Linux, and Muse Code installed at `~/.local/bin/muse` and signed in.

1. Open **Settings → Extensions**, paste this into **Folder, ZIP, or URL** and choose **Add**:

   ```
   https://github.com/desutha/openchamber-muse-usage
   ```

2. Read what the plugin asks for, then **Allow and enable**.
3. Open **Settings → Usage**, pick **Muse** and switch on **Show in work status panel**.

## What it touches

Runs `muse usage --json`. It gets no API key and makes no network calls of its own (the Muse CLI talks to Meta). It writes nothing.

It is one short file, `service/main.js`. Read it before you trust it.

## Troubleshooting

`muse usage failed`: run `muse usage` in a terminal, and `muse login` if needed.

## Contributing

This repository is published from [openchamber-plugins](https://github.com/desutha/openchamber-plugins), which has more usage plugins. Please send issues and pull requests there.

If it saved you a surprise, you can [buy me a coffee](https://ko-fi.com/darmasutha). A ⭐ is just as welcome.

MIT © Darma Sutha. Independent community project, not affiliated with or endorsed by OpenChamber, OpenCode or Meta.
