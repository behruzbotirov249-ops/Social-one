# Social One — Architecture

## Product scope
Social One is planned as a multi-platform social workspace for web, iOS and Android, with Uzbek, English and Russian localization. Provider capabilities must be labelled as **available**, **limited**, or **external**.

## Proposed system boundaries
- Web client: Next.js/TypeScript when the product moves beyond the current static prototype.
- Mobile clients: React Native + Expo.
- API: TypeScript service with modular connector adapters.
- Data: dedicated PostgreSQL project; Redis for queues/cache; object storage for media.
- Realtime: WebSockets or provider-approved webhook/event delivery.
- Authentication: first-party account sessions plus provider OAuth authorization.
- Secrets: server-side managed encryption/KMS. Never put provider client secrets or refresh tokens in browser code, localStorage, or Git.

## Connector adapter contract
Each provider adapter should implement:
- authorization URL + state/PKCE validation where supported;
- token exchange and encrypted server-side token persistence;
- scopes/capability discovery;
- webhook or scheduled sync handlers;
- rate-limit and retry handling;
- disconnect/revoke and data deletion;
- provider-specific error mapping.

## Provider constraints
Official APIs only. Telegram Bot API does not provide a full personal-account client. Instagram access is limited by Meta's eligible account/API rules. YouTube API quotas apply. TikTok and Threads require approved app products, scopes and review. Do not scrape sites or collect platform passwords.

## Privacy and age safety
- Distinguish visual experience mode from verified age/eligibility.
- Do not infer age from a selected UI mode.
- Before enabling child accounts, implement jurisdiction-aware age assurance, guardian consent, parental controls, server-enforced access rules and retention/deletion workflows.
- Provide least-privilege scopes, token revocation, export/delete, audit trails, TLS and row-level authorization.
- Apply database RLS to every user-owned table and test policies with multiple users.

## Backend environment status
The currently connected Supabase account exposes a project named `savdolashish` with marketplace tables (profiles, listings, negotiations, orders, offers and messages). It is not identified as a Social One backend, so this repository must not connect to or modify it. Create/select a dedicated Social One Supabase project before provisioning Social One tables or deploying API functions.

## Current prototype
The repository's `index.html` is a static UI prototype. Local draft storage is browser-local only. No real account authentication, provider connection, unified feed/inbox, or publishing is implemented.
