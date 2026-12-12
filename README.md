# MindUp

A cross-platform mobile brain-training, creativity, and mindfulness app built with **Expo (SDK 58)**, **React Native**, **Expo Router**, and **Firebase**.

---

## Screenshots

| Home | Games & Activities | Personal Growth | Progress |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" alt="Home Screen" width="200" /> | <img src="docs/screenshots/games.png" alt="Games & Activities Screen" width="200" /> | <img src="docs/screenshots/growth.png" alt="Personal Growth Screen" width="200" /> | <img src="docs/screenshots/progress.png" alt="Progress Screen" width="200" /> |

---

## Features

- **Home (`src/app/index.tsx`)** — Animated lavender dashboard showing daily goal progress, quick-launch activity areas (Memory, Logic, Creativity, Relaxation), and streaks.
- **Games & Activities (`src/app/explore.tsx`)** — Filterable activity hub (`All`, `Memory`, `Logic`, `Creativity`, `Relaxation`) featuring four interactive experiences:
  - **Memory Match** (`src/components/memory-match-game.tsx`) — 16-card (8 pairs) matching challenge with move tracking and score calculation.
  - **Number Puzzle** (`src/components/number-puzzle-game.tsx`) — Logic-based sliding number puzzle with move and time scoring.
  - **Creative World** (`src/components/creative-world-game.tsx`) — Interactive touch drawing canvas with 7 colors + eraser, 4 brush sizes, creative prompts, undo/clear controls, and a saved artwork gallery.
  - **Mindful Moments** (`src/components/mindful-moments-game.tsx`) — Guided breathing exercises (`Box Calm 4-4-4-4`, `Deep Relax 4-7-8`, `Quick Reset 4-2-6`), session timer (`1`, `2`, `3 min`), animated breathing orb, and a daily mood & reflection journal.
- **Personal Growth (`src/app/growth.tsx`)** — Daily wellness goals, growth categories, and human values tracker synced per day in Firestore.
- **Progress (`src/app/progress.tsx`)** — Weekly/monthly activity charts, 30-day category progress bars, active streak counter, and 6 unlockable achievements (`First Steps`, `Logic Explorer`, `Memory Master`, `Creative Mind`, `Kind Heart`, `Streak Starter`).
- **Profile (`src/app/profile.tsx`)** — Firebase email/password authentication, editable display name & interests, and user settings persisted to Firestore.

---

## Tech Stack

- **Framework:** Expo (`~58.1.1`), React Native (`0.88.1`), React (`19.3.0`), TypeScript (`~6.0.3`)
- **Navigation:** Expo Router (`~58.0.34`) with Native Tabs
- **Backend & Persistence:** Firebase Authentication & Cloud Firestore (`firebase ^13.4.0`), `@react-native-async-storage/async-storage`
- **Build & Updates:** EAS Build & EAS Update (`expo-updates ~58.0.23`)

---

## Project Structure

```text
MindUp/
├── assets/images/              # App icons, splash screen, and tab icons
├── src/
│   ├── app/                    # Expo Router screens (Home, Explore, Growth, Progress, Profile)
│   ├── components/             # Games, modals, UI & navigation components
│   ├── config/firebase.ts      # Firebase app, Auth, and Firestore setup
│   ├── constants/              # Palette, theme, goals, achievements, interests
│   ├── context/                # AuthContext & ActivityContext providers
│   ├── hooks/                  # Custom hooks for goals, stats, and saving results
│   ├── service/                # Firestore user, score, and goal services
│   ├── types/index.ts          # Shared TypeScript interfaces
│   └── utils/                  # Date helpers & progress/streak calculations
├── app.json                    # Expo configuration (com.mindupdragon.mobile)
├── eas.json                    # EAS Build & Update profiles
├── firestore.rules             # Cloud Firestore security rules
└── .env.example                # Required Firebase environment variable keys
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase Environment Variables

Copy `.env.example` to `.env.local` and fill in your Firebase project credentials:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

Deploy `firestore.rules` to your Firebase project so authenticated users can read and write only their own data under `users/{uid}`.

### 3. Run the App Locally

```bash
npx expo start
```

Available scripts in `package.json`:

| Command | Description |
| :--- | :--- |
| `npm start` | Start Expo development server |
| `npm run android` | Start on Android emulator/device |
| `npm run ios` | Start on iOS simulator |
| `npm run web` | Start web build |
| `npm run lint` | Run Expo ESLint |
| `npx tsc --noEmit` | Run TypeScript type check |

---

## Building & Over-the-Air (OTA) Updates with EAS

Ensure you are logged into your Expo account (`npx eas-cli@latest login`) and have pushed your environment variables to EAS (`npx eas-cli@latest env:push preview`).

### Build Android APK (Preview)

```bash
npx eas-cli@latest build --platform android --profile preview
```

### Build iOS (Real Device or Simulator)

```bash
# Physical iOS device (.ipa, requires Apple Developer account)
npx eas-cli@latest build --platform ios --profile preview

# iOS Simulator build (macOS)
npx eas-cli@latest build --platform ios --profile ios-simulator
```

### Publish an OTA Update (JS/UI/Assets without reinstalling APK)

```bash
npx eas-cli@latest update --channel preview --environment preview --message "Describe your update"
```

---

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
