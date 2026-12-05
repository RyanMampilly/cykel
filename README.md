# Cykel

Cykel is a React Native app built with Expo. It tracks bike rides and walks, estimates direct fuel-related impact from user-provided assumptions, and displays journey history.

## Run with Expo Go

Install dependencies and start Expo:

```bash
npm install
npm start
```

Scan the QR code with Expo Go on a device on the same network. Press `i` or `a` in the terminal to open an iOS or Android simulator.

Location permission is requested only when a journey starts. After sign-in, saved journeys and profile assumptions are loaded from Supabase. Missing impact assumptions are filled with the calculator defaults (8.9 L/100 km, 1.55 per litre, and 2.31 kg CO₂/L) and saved to the signed-in user's profile without replacing existing values. The car-replacement estimate is enabled for each session and can be turned off in Profile.

## Supabase API

The app supports email/password sign-in and account creation with a username. The Supabase auth, profile, and journey API modules are in `src/api`; authenticated sessions are persisted on device. A completed GPS journey saves its distance, duration, average speed, route points, and fuel-impact estimates. Fuel saved uses distance and vehicle fuel economy; fuel price determines money saved, while duration determines average speed. To configure Supabase, copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from your project. Restart Expo after changing environment variables. The Supabase project must have the matching `profiles` and `journeys` tables, the profile-creation trigger, and row-level security policies.

## Available scripts

- `npm start` — start the Expo development server
- `npm run ios` — open the iOS simulator
- `npm run android` — open the Android emulator
- `npm run web` — run the Expo web target
- `npm run typecheck` — run TypeScript checks

The route planner and community totals are frontend placeholders and do not claim live route or citywide data.
