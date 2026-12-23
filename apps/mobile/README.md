# Social One — Mobile app

The native client lives in `apps/mobile` and uses React Native + Expo + TypeScript. It is the first mobile UI foundation for iOS and Android.

## Requirements
- Node.js 22.13 or newer
- npm
- Expo CLI through `npx`

## Run
```bash
cd apps/mobile
npm install
npx expo start
```

Use the Expo Go app or a development build compatible with the selected Expo SDK. For browser preview, install the web peer dependencies supported by Expo SDK 58 and run `npx expo start --web`.

## Included in this milestone
- Native dashboard shell and bottom navigation
- Uzbek, English and Russian UI copy
- YouTube, Telegram and Instagram brand tiles from the supplied reference images
- Local in-memory draft preview
- Explicit placeholder states for integrations that are not connected

## Not implemented
Provider OAuth, real messaging, synchronized feeds, publishing, backend authentication, remote persistence, push notifications and production Liquid Glass materials are not included yet. Drafts currently live only in app memory and are lost when the app restarts.
