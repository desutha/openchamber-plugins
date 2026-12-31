# 🎙 ElevenLabs usage for OpenChamber

ElevenLabs credits used out of your limit, with the reset date, from ElevenLabs' official subscription endpoint.

It appears as its own card in the [OpenChamber](https://github.com/openchamber/openchamber) Usage panel.

## Install

You need OpenChamber **2.12** or newer on macOS or Linux, and ElevenLabs connected in OpenCode. A restricted API key needs permission to read the user.

1. Open **Settings → Extensions**, paste this into **Folder, ZIP, or URL** and choose **Add**:

   ```
   https://github.com/desutha/openchamber-elevenlabs-usage
   ```

2. Read what the plugin asks for, then **Allow and enable**.
3. Open **Settings → Usage**, pick **ElevenLabs** and switch on **Show in work status panel**.

## What it touches

Receives your ElevenLabs key only, after you allow it, and sends one `GET` to `api.elevenlabs.io`. Redirects are refused. The key is never stored or logged.

It is one short file, `service/main.js`. Read it before you trust it.

## Troubleshooting

`ElevenLabs rejected the key`: give it permission to read the user, or reconnect ElevenLabs in OpenCode.

## Contributing

This repository is published from [openchamber-plugins](https://github.com/desutha/openchamber-plugins), which has more usage plugins. Please send issues and pull requests there.

If it saved you a surprise, you can [buy me a coffee](https://ko-fi.com/darmasutha). A ⭐ is just as welcome.

MIT © Darma Sutha. Independent community project, not affiliated with or endorsed by OpenChamber, OpenCode or ElevenLabs.
