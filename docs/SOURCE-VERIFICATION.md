# Verification evidence

## Public browser suite

Executed with Node 22 and headless Chromium against `demo-web/`:

- Reactor and synthetic-demo disclosure render
- Synthetic service-health question and cards
- Local briefing and browser-persisted timer
- Generated audio and generated cover art
- Sensitive-integration isolation

**5 tests passed.** No real microphone, production backend, provider key or device is used by the suite.

## Configuration and source checks

- `docker compose --env-file .env.example config --quiet` passed.
- Direct AST parsing of every Python source file passed.
- Gitleaks redacted scan of the staged release found no secret findings.
- Targeted searches for personal example identities, private deployment domains/hosts and private deployment identifiers passed after replacement.

## Isolated application smoke test

A separate Compose project was built from the sanitized source and run on loopback only. The local example `.env.example` supplied placeholder owner/session configuration; there were no production provider keys or integrations.

Verified by actual HTTP/backend checks:

1. The brain and speech container images built.
2. The speaker model matched the Dockerfile's current official SHA-256.
3. Backend owner authentication succeeded.
4. A typed offline help request returned a real backend answer about using offline commands.
5. The speech service became healthy and responded to its health endpoint.

The smoke application was not used to validate third-party mail, devices, accounts, external providers, or physical device behavior.

Afterward, the temporary containers, named volumes, model state, images, network and generated test state were removed. Only this non-sensitive verification summary was kept for documentation.
