# Cykel

Cykel is a mobile-first frontend prototype for tracking bike rides and walks and understanding their estimated impact.

## Getting started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app. Journey tracking uses the browser Geolocation API after the user starts a trip. Recorded journeys and impact assumptions are held in page memory for this frontend preview only.

The tracker map is loaded client-side with Leaflet and OpenStreetMap tiles; the current GPS point is marked after location access is granted. The shared app shell also has a subtle WebGL dark-green flow background, with a solid forest-green fallback and reduced-motion support. Route directions, account sign-in, and persistent storage are not connected. The preview uses the public OSM tile service with attribution, which is not intended for heavy production traffic. Opening the tracker map sends tile requests for its displayed area.

Environmental estimates require user-provided vehicle and fuel assumptions and are shown only when the user opts in to treating tracked distance as car-replacing distance.

The shared header, animated responsive navigation dock, and in-memory app state live in `src/app/(tabs)/layout.tsx`, `src/components/ui/floating-dock.tsx`, and `src/app/(tabs)/app-context.tsx`. Each tab has its own route page: Home (`/`), Track (`/track`), Routes (`/routes`), Impact (`/impact`), Community (`/community`), and Profile (`/profile`).

## Available scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run start` — serve the production build
- `npm run typecheck` — run TypeScript checks
