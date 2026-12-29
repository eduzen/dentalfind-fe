# Dentalfind frontend

React and TypeScript frontend for the Dentalfind Django API.

## Local development

```sh
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

Start Django separately using `../dentalfind/README.md`. Use `http://localhost:5173`
for the frontend and `http://localhost:8000` for Django; don't mix `localhost` and
`127.0.0.1`. In local development, Django prints verification links to its console.
Create vacancies in Django admin to populate the live marketplace.

Orval generates typed API functions and TanStack Query hooks from the committed
Django OpenAPI snapshot. See [openapi/README.md](openapi/README.md) for schema
updates, API configuration and session behavior.

## User journeys

- `/opportunities` shows live vacancies with server-side keyword, location and
  employment filters and a **Load more** button. Saved cards are local to this
  browser. Role and employment labels are localized; schedules and compensation
  are displayed as entered by the practice.
- `/practices` shows nearby practice branches as a list and optional map. Guests
  see up to five per search; signed-in users can load more. The homepage and
  navigation both link to it. Results depend on available practice pins.
- `/how-it-works` explains the professional and practice journeys. The homepage
  previews live vacancies; `/opportunities` is the paginated marketplace.
- `/sign-up` offers the professional and practice journeys, then asks how to sign up.
  Email signup creates
  an inactive account and sends a verification email. `/verify-email` verifies
  it on explicit confirmation and can request a new link. Practice signup
  creates a pending ownership claim, not verified ownership.
- `/login` signs in and out using Django sessions. Applying from a vacancy
  requires a signed-in account with a professional profile, which can be added
  after sign-in if the account does not have one.

The public and authentication pages support English, Dutch and Spanish, and light,
dark or system themes. The
canonical signup paths are `/sign-up`, `/sign-up/work`, and `/sign-up/practice`.

### Google sign-in and signup

Set `VITE_GOOGLE_LOGIN_ENABLED=true` only when the backend OAuth client, callback,
CORS, and cookies are configured and tested. Keep OAuth credentials on the
backend. Returning users sign in through Google; new users choose a journey
first and complete their profile after the provider redirect. See the backend
README for Google client setup and rollout order.

### Nearby search and maps

**Use my location** requests browser permission only after a click. Coordinates
stay in component memory. For vacancy search, coordinates are not sent to Django.
For practice search, only an approximate position (rounded to two decimal places)
is sent in the request body; Amsterdam and Weesp presets work without permission.
Neither feature stores device location in local storage or draws it on the map.
For vacancies, distance sorting, radius filtering, the map and saved-only filtering apply to
loaded listings. Vacancies without coordinates remain visible when no radius is
selected and never appear as map pins. City/area search works without permission.

The optional map uses Leaflet and OpenStreetMap raster tiles, loaded only when
**Show map** is clicked and there are pins. The tile service receives the visitor's
IP and visible map area, but we do not send it their exact coordinates or draw
their location. Before scaling traffic, review the [OpenStreetMap tile usage
policy](https://operations.osmfoundation.org/policies/tiles/); the public service
has no SLA and does not allow bulk downloading or offline prefetching.

`src/services/location.ts` implements provider-independent distance math,
`src/hooks/useUserLocation.ts` handles browser permission, and `MapView.tsx` provides
an interface for map providers. `OpenStreetMapProvider.tsx` owns Leaflet and tile
service details. If the provider changes, update the visitor-facing privacy copy.

## Checks

```sh
bun run lint
bun run format:check
bun run test
bun run build
```

Use `bun run lint:fix` and `bun run format` to apply supported fixes. To enable the
optional Git hooks, install [prek](https://prek.j178.dev/), run `prek install`, and
use `prek run --all-files` to check the whole repository. Hooks use installed
project dependencies without downloading packages. CI also runs the checks above.

## Deploy to Cloudflare Workers

`wrangler.jsonc` serves `dist/` and falls back to `index.html` for SPA routes. No
Worker script is needed. Deploying the frontend does not deploy Django. Set
`VITE_API_URL` before building and use frontend and API hostnames on the same
site, such as `https://dentalfind.nl` and `https://api.dentalfind.nl`, for Django
session cookies. A `workers.dev` frontend is cross-site to `api.dentalfind.nl`.

```sh
bun run wrangler login
bun run wrangler whoami
bun run deploy:check
bun run deploy
```

Confirm the account and existing Worker name (`dentalfind-fe`) before publishing.
`bun run preview:worker` serves the built app in the local Workers runtime. For
CI, keep `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the CI secret store.
Never commit credentials or environment-specific secrets.
