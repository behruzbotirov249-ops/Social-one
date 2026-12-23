# Social One — Real-time Admin and iPhone Liquid Glass specification

## 1. Real-time admin panel

The admin panel is an operational control plane, not a public dashboard. It must be served by the authenticated backend and enforce permissions on every API request.

### Core overview
- Live active users and sessions, with a clearly defined activity window.
- New registrations, sign-in failures and account status summaries.
- Connected-provider health for Telegram, Instagram, YouTube, TikTok and Threads.
- Last successful sync, queue depth, failed jobs and retry status.
- Media storage and upload health, API quota/rate-limit status where providers expose it.
- Moderation queue, user reports and safety escalations.
- Service uptime, API latency, error rate and background-job health.

### Real-time behavior
- Use server timestamps as the source of truth; display UTC and the administrator's local time.
- Stream permitted operational events over WebSockets or Supabase Realtime.
- Show connection state, last heartbeat and last updated timestamp.
- Reconnect with backoff and fall back to periodic polling if streaming is unavailable.
- Never present stale cached metrics as live; visibly mark stale data.

### Security
- Roles: owner, administrator, moderator and support, each with explicit least-privilege permissions.
- Enforce RBAC on the server and database; hiding a button is not authorization.
- Require MFA for privileged roles; log sensitive actions in an append-only audit trail.
- Protect personal data: aggregate metrics by default and reveal individual records only for an authorized support/moderation purpose.
- Rate-limit admin endpoints and alert on suspicious privileged actions.

## 2. iPhone Liquid Glass experience

Use a native-feeling, restrained Liquid Glass visual language rather than applying blur to every surface.

### Visual language
- Layered translucent navigation, sheets and floating controls over readable content.
- Material blur, subtle specular highlights, fine borders and soft depth.
- Strong typography hierarchy, generous spacing and consistent corner radii.
- Keep text and essential controls on sufficiently opaque surfaces for legibility.
- Reserve glass treatment for navigation, toolbars, overlays and selected cards; use solid surfaces for dense reading and forms.

### iOS quality requirements
- Respect safe areas, Dynamic Type, VoiceOver labels and minimum touch target sizes.
- Support light and dark appearance and Reduce Motion.
- Keep animations short, purposeful and interruptible; avoid parallax that impairs accessibility.
- Validate on current supported iPhone sizes and notches/Dynamic Island.
- If built with React Native, evaluate native blur/material components; if web, use progressive CSS backdrop-filter with a solid fallback.
- A GitHub Pages web preview is not a substitute for a signed native iOS app.

## 3. Live time and freshness

- Use backend-generated UTC timestamps for events and sync records.
- Convert timestamps for display using the device locale/time zone.
- Display “Live”, “Delayed” or “Offline” based on heartbeat freshness thresholds.
- Do not use the device clock as the authoritative event timestamp.

## 4. Acceptance criteria

- Admin endpoints reject unauthenticated and insufficiently privileged requests.
- Role changes and sensitive admin actions appear in the audit log.
- Live metrics update without manual refresh and visibly recover after a dropped connection.
- Stale/offline states are distinguishable from healthy live states.
- iPhone UI remains readable with Reduce Transparency/Reduce Motion and larger text settings.
- Glass effects have a usable fallback and do not block scrolling, focus or touch interaction.
- No real user secrets, OAuth tokens or service-role keys are shipped to the client.
