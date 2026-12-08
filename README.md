# Jarvis

**A voice-centric personal assistant with a live reactor interface, offline speech components, native clients, and an isolated interactive product demo.**

Jarvis combines a FastAPI “brain,” a local speech service, optional model-provider routing, and Android/Windows clients. This portfolio release separates the real application architecture from a safe browser presentation that anyone can explore without credentials.

[Try the interactive demo](https://jarvis.manan-shah.tech) · [Run locally](#run-the-minimal-application-stack) · [Privacy and security](#privacy-and-security)

![Jarvis reactor and guided feature walkthrough](docs/demo-preview.png)

## Explore in under two minutes

Open the hosted demo and try:

- **What can Jarvis do?** — the capability overview
- **Server health** — a synthetic self-hosted status report
- **Morning briefing** — a sample briefing and schedule cards
- **Play example audio** — a generated audio file and example cover
- **Timer demo** — a locally running browser timer
- **Create a sample résumé** — generate a role-matched, downloadable HTML résumé from a synthetic profile; choose **Laptop** or **Phone** in the device walkthrough to replay the hand-off
- **Live meeting translation** — choose Teams, Zoom, Meet or a WhatsApp call and German, English or Hindi; watch the ask card, far-side captions with the original line above the translation, two suggested replies per line with their meanings, pause/stop, and the same moment on a phone
- **Ask for a private integration** — the privacy boundary in action
- **Tap the reactor** — a guided morning example
- **The information button** — the demo’s data-flow and privacy boundaries

The voice toggle uses your browser’s available speech synthesis when supported. The current public demo **does not record your microphone**, run a live language model, inspect your devices, reach a vault, or execute account actions.

The meeting-translation walkthrough is scripted end to end. It demonstrates the real product’s flow — the “Translate this meeting?” card, far-side-only listening, captions hidden from screen sharing, original line plus translation, suggested replies with meanings, and the phone call overlay — without opening a call, a microphone or a translation service.

> **Demo ≠ production backend.** All demo answers and records are deterministic examples. The goal is to make the product experience understandable without giving a stranger access to the private assistant.

## Architecture

```text
                    Typed or spoken interaction
                               │
                  ┌────────────▼────────────┐
                  │ Jarvis browser client   │
                  │ Reactor, cards, timers  │
                  └────────────┬────────────┘
                               │
                    ┌──────────▼───────────┐
                    │ FastAPI “brain”      │
                    │ Offline commands     │
                    │ Conversation & tools │
                    └──────┬────────┬──────┘
                           │        │
              ┌────────────▼───┐  ┌─▼──────────────────┐
              │ Speech service │  │ Optional model     │
              │ Whisper/Kokoro │  │ providers or local │
              │ offline audio  │  │ Ollama endpoint    │
              └────────────────┘  └────────────────────┘
```

Android and Windows clients add native integrations. Optional integrations—mail, project APIs, device actions, resume workflows, and external model providers—must be configured by the person running the software. They are **not connected automatically** in this release or its Vercel demo.

### Production versus public demo branches

| Branch | Purpose |
|---|---|
| `main` | Portable application source, backend components, optional integrations, setup and native notes |
| `demo` | Synthetic browser presentation with deterministic answers, generated audio/cover art, and no private-service dependency |

## Run the interactive demo locally

Only a static file server is needed:

```bash
python3 -m http.server 4173 --bind 127.0.0.1 --directory demo-web
```

On Windows, substitute `py -m http.server` if `python3` is unavailable. Open **http://127.0.0.1:4173**. No login, API key, device, or remote host is needed.

## Run the minimal application stack

The minimal stack starts the **brain and speech service** without mail, Coolify, other projects, a host Tailscale socket, or a pretrained language-model account.

### Requirements

- Docker with Compose v2
- Linux-style Docker environment recommended for the provided commands
- Several GB of disk space for images/model artifacts
- Adequate RAM for local speech models; the Compose speech limit is 4 GB
- CPU architecture compatible with the container base images you choose

### Start it

```bash
cp .env.example .env
```

Edit `.env` and replace the placeholder owner password and session secret with **new values for your local environment**:

```dotenv
OWNER_USER=demo
OWNER_PASSWORD=choose-your-own-local-password
SESSION_SECRET=choose-your-own-long-random-session-secret
```

Then validate and start:

```bash
docker compose --env-file .env.example config --quiet
docker compose up --build -d
```

When the backend is up, open **http://127.0.0.1:8080** and sign in using **your own** `OWNER_USER` / `OWNER_PASSWORD` from `.env`.

The Compose configuration binds the web application to **loopback only** by default. The brain and speech containers use persistent volumes for application/model state; the sample integration mounts do not select anybody’s private storage directory.

### What works out of the box?

The intended minimal path is:

- Application startup and owner authentication
- The browser client and conversation flow
- Offline command handling for supported local skills
- Local speech-service startup once its declared models are available

Complete native-device behavior and all external integrations are **not assumed or enabled by that path**. Check the running service logs and your version-specific dependencies before adding them.

## Optional model providers and integrations

The `freellm` container has an **optional `online-providers` profile**. It is excluded from the default stack. To use online providers:

1. Read the provider router’s official documentation and license.
2. Generate a new encryption key with your password manager or a local tool such as `openssl rand -hex 32`.
3. Put your own provider configuration in `.env` as `FREELLM_CONFIG`, following the router’s expected schema.
4. Review rate limits, quotas, provider retention, and outbound network access.

```bash
docker compose --profile online-providers up --build -d
```

**No provider list, account endpoint, API key, free-model entitlement, or working credit balance is supplied here.** The optional placeholder is not intended to enable unreviewed online usage.

For local Ollama, start your own authorized service on the Docker host and review the default `OLLAMA_URL` and `LOCAL_MODEL` in `.env`. `host.docker.internal: host-gateway` is declared for Linux Compose environments; replace the endpoint as appropriate for your platform.

For mail, Coolify, project APIs, storage, and device discovery, supply your own endpoints and credentials deliberately. The original private networks, sender identities, personal device addresses, and shared service identifiers have been removed.

## Native clients

### Android

Prerequisites: JDK 17 and Android SDK 36 with a compatible Gradle environment.

```bash
cd android
gradle assembleDebug --no-daemon
```

Use your emulator/network setup or an authorized physical device for integration testing. Wake models and native helper artifacts are generated by parts of the Android build; do not assume generated secrets belong in version control. Configure your own backend address and login before connecting anything real.

### Windows

Prerequisites: .NET 10 SDK and WebView2 Runtime.

```bash
dotnet publish windows/Jarvis.csproj -c Release -r win-x64
```

Native speech/on-device features have their own model and OS requirements. The Vercel presentation does not claim to execute any of those native behaviors.

## Repository map

```text
brain/                    FastAPI application, static browser client, local command logic
brain/static/             Native browser client used by the application
ears/                     Whisper/Kokoro speech container
android/                  Android host/client and optional native integrations
windows/                  Windows client, orb and native helpers
docs/                     Architecture and native documentation plus demo captures
examples/local-media/     Intentionally empty, developer-controlled sample mount
demo-web/                 Separate, entirely synthetic public browser demo
demo-web/static/audio/    Tiny generated audio sample; no borrowed recording
tests/                    Playwright checks for the isolated demo
docker-compose.yml        Portable minimal stack with optional provider profile
.env.example             Placeholder-only configuration template
.vercel configuration     Static demo routes and automatic demo-branch deployment
```

## Verification

Run the same public demonstration checks locally with Node.js 22 or newer:

```bash
npm ci
npx playwright install chromium
npm test
```

The browser tests cover:

1. Reactor rendering and the synthetic-demo disclosure
2. Typed health-question handling and local cards
3. Local briefing and timer behavior
4. Generated audio/example cover rendering
5. Repeat-click replacement rather than duplicate response cards
6. Synthetic résumé generation and a real HTML download
7. Laptop and phone résumé walkthroughs
8. Sensitive-integration isolation

The résumé command formats fixed sample data into an editable document; it does not use a model or claim a live job-site integration. Open the downloaded HTML file and use browser **Print → Save as PDF** when needed.

They also monitor browser errors and disallow unsolicited external requests. On CI, Playwright’s Linux dependencies have an explicit installation step. See `.github/workflows/demo.yml`.

The Compose file is validated against `.env.example`. No physical device, private vault, production mailbox, personal file store, external language model, or private host is required or contacted for the public demo.

## Privacy and security

- No production `.env`, access tokens, account recipients, signing keys, secret provider configurations, personal conversations, audio recordings, clipboard contents, emails, or device pairings are included.
- Generated demo examples do not identify real people, devices, accounts, or places.
- **Do not paste a real provider key or vault password into the hosted demo.** The demo never asks for one; browser inputs should be treated as public demonstration inputs.
- Native command execution and account integrations belong in a private, explicitly configured deployment—not in the public presentation.
- Use only devices and accounts you are authorized to operate. Keep native privilege, microphone, accessibility, and automation permissions minimal and intentional.
- Before making a real deployment reachable outside your device, configure authentication, TLS, network restrictions, rate limits, backups, and careful review of external integrations.
- Non-secret source examples use loopback, example identifiers, or inert placeholders. Where a feature needs a real connection, you must provide it yourself and review that connection.

## Product links

- [Interactive synthetic demo](https://jarvis.manan-shah.tech)
- [Native architecture notes](docs/NATIVE.md)
- [Browser verification workflow](.github/workflows/demo.yml)
