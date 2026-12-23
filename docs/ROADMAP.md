# Social One — Delivery checklist

Legend: [x] completed and verified; [~] partially implemented; [ ] not completed / blocked by external setup.

## Repository and first UI
- [x] Create private GitHub repository and connect GitHub integration.
- [x] Add responsive static dashboard.
- [x] Add Uzbek, English and Russian UI translations.
- [x] Add platform capability placeholders for Telegram, Instagram, YouTube, TikTok and Threads.
- [x] Add browser-local draft saving.
- [x] Document current prototype limits and architecture.
- [x] Add GitHub Actions workflow for GitHub Pages deployment.
- [x] Add a Node.js static validation script to the deployment pipeline.
- [x] Add `.nojekyll` for static-site hosting.
- [ ] Enable GitHub Pages in repository Settings (Pages source: GitHub Actions) and verify first deployment URL.

## Product foundation
- [~] Define modular connector architecture and provider capability states.
- [x] Select React Native + Expo + TypeScript as the shared iOS/Android mobile technology.
- [~] Scaffold the Expo iOS/Android app with TypeScript, localized dashboard, bottom navigation and supplied YouTube/Telegram/Instagram assets; device build and QA still required.
- [ ] Validate the Liquid Glass-inspired iPhone experience and accessibility on physical devices.
- [ ] Build the production web client and connect it to the shared backend.
- [ ] Implement real first-party authentication and profile management in a dedicated Social One backend.
- [ ] Implement per-user preferences, connected-account metadata, activity and saved items in dedicated database with tested RLS.
- [ ] Implement secure server-side token vault using managed encryption/KMS.
- [ ] Implement audit, token revocation, account export and deletion.

## New experience requirements
- [ ] Real-time admin panel: live active users/sessions, signups, provider connection health, sync status, errors, moderation queue and operational metrics.
- [ ] Admin RBAC: owner, administrator, moderator and support roles; least-privilege permissions, MFA, audit trail and protected admin routes.
- [ ] Live time and real-time updates: server-sourced UTC timestamps, user-local display, last-sync/heartbeat indicators and WebSocket or realtime event delivery.
- [ ] iPhone Liquid Glass design system: translucent layered surfaces, material blur, subtle highlights, depth, rounded geometry and restrained motion.
- [ ] iOS adaptive layouts: safe-area handling, Dynamic Type, light/dark appearance, reduced-motion support, accessible contrast and touch targets.
- [ ] Progressive enhancement and graceful fallback for browsers/devices without backdrop-filter or advanced visual effects.
- [ ] Design QA on small and large iPhone screens plus web responsive breakpoints; do not imitate system UI in ways that reduce usability.

## Integrations
- [ ] Telegram official integration (Bot API capabilities only unless a compliant MTProto client is separately designed).
- [ ] Instagram official API integration; eligible account and permission review required.
- [ ] YouTube Data API integration with quota management.
- [ ] TikTok API integration with product approval and scopes.
- [ ] Threads API integration with permissions and app review.
- [ ] Unified feed, inbox, notifications, media upload and publishing, respecting each provider's supported capabilities.

## Safety, quality and launch
- [ ] Age assurance, guardian consent and server-enforced child-safety controls before offering child accounts.
- [ ] Accessibility, localization, security and privacy reviews.
- [ ] Automated unit, integration, end-to-end and RLS isolation tests.
- [ ] Monitoring, alerting, backups, incident response and production deployment.
- [ ] Load, performance, browser/device compatibility and recovery tests.
- [ ] Provider app reviews and production credentials.

## External inputs required
- A dedicated Social One Supabase project (do not reuse the unrelated `savdolashish` project).
- Provider developer accounts, app registrations, OAuth client IDs/secrets and approved scopes.
- Production domain, privacy policy, terms, data-retention and child-safety compliance review.
- Apple Developer account and signing/distribution setup for a native iPhone app.
