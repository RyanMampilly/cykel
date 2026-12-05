# Cykel

Cykel is a React Native app built with Expo. It tracks bike rides and walks, estimates direct fuel-related impact from user-provided assumptions, and displays journey history.

## Run with Expo Go

Install dependencies and start Expo:

```bash
npm install
npm start
```

Scan the QR code with Expo Go on a device on the same network. Press `i` or `a` in the terminal to open an iOS or Android simulator.

Location permission is requested only when a journey starts. Journey records and impact assumptions are currently held in memory and reset when the app restarts.

## Available scripts

- `npm start` — start the Expo development server
- `npm run ios` — open the iOS simulator
- `npm run android` — open the Android emulator
- `npm run web` — run the Expo web target
- `npm run typecheck` — run TypeScript checks

The route planner and community totals are frontend placeholders and do not claim live route or citywide data.
