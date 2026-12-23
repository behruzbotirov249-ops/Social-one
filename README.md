# Social One

Social One is a cross-platform social super-app concept. This repository currently contains the first responsive web UI foundation.

## Current state

- Responsive dashboard UI for desktop and mobile
- Uzbek, English and Russian interface language switcher
- Navigation shell for Home, Unified Inbox, Discover, Create Studio, Saved, Connected Accounts and Settings
- Local draft saving in the current browser using localStorage
- Explicit integration status for Telegram, Instagram, YouTube, TikTok and Threads

## Important: prototype boundaries

This is a frontend prototype, not a production social client. Provider OAuth, API authorization, real feed synchronization, inbox messaging, publishing, user authentication and server-side token storage are **not implemented**. The platform cards intentionally show that provider setup is required. Do not collect provider passwords or store OAuth tokens in browser storage.

## Run locally

Open `index.html` in a modern browser, or serve the repository with any static HTTP server.

## Next engineering milestones

1. Confirm and connect the existing backend environment; document its actual API contract.
2. Add secure server-side authentication/session handling and profile/preferences APIs.
3. Implement age eligibility, guardian consent and server-enforced access controls before enabling child accounts.
4. Add provider-specific OAuth flows and scopes through official APIs only.
5. Build connector adapters, unified inbox/feed, sync jobs, revocation, audit and data export/deletion.
6. Add automated tests, accessibility review, error handling and deployment pipeline.

## Product principles

- Modular architecture; provider adapters isolate platform-specific behavior.
- OAuth 2.0 / PKCE where supported; secrets remain server-side and encrypted with managed key infrastructure.
- Clear capability states: available, limited, or external.
- Adaptive experience modes are presentation preferences, not proof of a user's age.
