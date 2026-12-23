# Social One

Social One is a cross-platform social workspace. The repository now contains a responsive web prototype and the first React Native + Expo mobile app foundation.

## Repository layout

- `index.html` — current GitHub Pages web prototype.
- `apps/mobile` — Expo + React Native + TypeScript app for iOS and Android.
- `docs` — architecture, delivery roadmap and product requirements.

## Mobile app

The first mobile screen includes:
- Dark Social One dashboard with bottom navigation.
- Uzbek, English and Russian interface copy.
- The supplied YouTube, Telegram and Instagram app-icon images.
- A local draft composer and sample preview content.
- Explicit setup-required states for platform connections.

### Run on a device

Requirements: Node.js 22.13+ and npm.

```bash
cd apps/mobile
npm install
npx expo start
```

Open the project in a compatible Expo Go app or a development build. For iOS simulator use `npm run ios`; for Android emulator use `npm run android`.

## Web prototype

Open `index.html` or visit the [Social One web preview](https://behruzbotirov249-ops.github.io/Social-one/).

## Important implementation boundaries

The mobile app is an initial UI scaffold, not a production social client. The draft composer currently stores items only in React state and clears them when the app restarts. Provider OAuth, real feed synchronization, unified messaging, publishing, push notifications, backend authentication, remote persistence and production-native Liquid Glass materials are not implemented yet.

Official provider APIs and approved OAuth scopes must be used. Never collect platform passwords or commit client secrets, access tokens or refresh tokens. A dedicated Social One backend is required before enabling account and sync features.

## Product principles

- Modular architecture; provider adapters isolate platform-specific behavior.
- OAuth 2.0 / PKCE where supported; secrets remain server-side and encrypted with managed key infrastructure.
- Clear capability states: available, limited, or external.
- Adaptive experience modes are presentation preferences, not proof of a user's age.
