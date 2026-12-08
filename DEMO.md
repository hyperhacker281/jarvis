# Jarvis isolated demo branch

This branch presents Jarvis's interface and product patterns without connecting to a private assistant or real user's services.

## What is demonstrated

- The existing reactor, conversation layout and result cards
- Deterministic help, health and morning-briefing replies
- In-browser timers and local browser storage
- Generated cover art and a tiny generated audio sample
- Optional text-to-speech supplied by the visitor's browser
- An interactive laptop/phone hand-off for **create resume for this job**
- A role-matched résumé with a real, locally generated HTML download
- A scripted **live meeting translation** walkthrough for Teams/Zoom/Meet/WhatsApp calls in German, English and Hindi: ask card, far-side captions with the original line above the translation, pause/stop, two suggested replies per line with meanings, capture-hidden overlay, and the phone call view

## What is deliberately absent

- Live microphone capture, server transcription or live speech recognition
- Provider and API credentials or account login
- Real device commands, messages, contacts, vault entries or locations
- Coolify and private-network integrations
- Native-device claims made by the actual application

The `demo-web/` adapter serves the presentation. It is not the production API used by the FastAPI application in `main`.

## Static deployment

`vercel.json` serves `demo-web/`, maps generated preview/audio assets and enables automatic deployment of this `demo` branch. Automatic Vercel deployment from `main` is disabled. API-looking sample endpoints return only local demo responses or the small generated audio/cover assets. No service key, backend process, host port or external data store is required.

See [README.md](README.md) for local setup, source architecture, optional native integrations and verification commands. See [SOURCE-VERIFICATION.md](docs/SOURCE-VERIFICATION.md) for the actual browser, build, backend-authentication and speech-health evidence.
