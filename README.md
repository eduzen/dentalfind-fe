# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Deploy to Cloudflare Workers

The app is deployed as static assets on Cloudflare Workers using the project-local
Wrangler CLI. `wrangler.jsonc` serves `dist/` and falls back to `index.html` for
client-side routes, including signup URLs. No server-side Worker script is needed.
The static frontend uses a separately hosted Django API. Publishing the assets
alone does not provision or configure the backend.

```sh
bun install
bun run wrangler login
bun run wrangler whoami
bun run deploy:check
bun run deploy
```

The configured Worker name is `dentalfind-fe`, targeting the default environment
on your authenticated account. If your login has access to multiple accounts, set
`CLOUDFLARE_ACCOUNT_ID` to the intended account ID before deploying. Check whether
that Worker already exists before deploying to avoid overwriting another app.
Wrangler prints the public `workers.dev` URL after deployment. No custom domain is
configured.

- `bun run preview:worker` builds and serves the app in the local Workers runtime.
- `bun run deploy:check` builds and validates packaging without publishing.
- `bun run deploy` builds and publishes the app.

For CI, supply `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` through your CI
secret store with permissions appropriate to the target account and Worker. Never
commit credentials. Local `.env*`, `.dev.vars*`, and `.wrangler/` files are ignored.

See the [Workers static assets documentation](https://developers.cloudflare.com/workers/static-assets/)
and [SPA routing guide](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/).

## Typed API and server state

The frontend uses **Orval + TanStack Query** to generate typed API functions and
hooks from the Django backend's committed OpenAPI contract. See
[openapi/README.md](openapi/README.md) for schema setup, configuration, and usage.

```sh
cp .env.example .env.local
bun run api:generate
bun run build
bun test
```

Generated code lives in `src/api/generated/`; handwritten request behavior and
query defaults live in `src/api/client.ts` and `src/api/queryClient.ts`. The app
mounts a shared `QueryClientProvider`. Opportunity listings, applications, login,
signup, and email verification use the backend API.

## Public pages

- `/opportunities` reads live vacancies and supports keyword, location and
  employment filters, saved cards, and an empty-state reset. Applications require
  a signed-in account with a professional profile.
- `/how-it-works` explains the professional and practice journeys with separate
  steps and signup links. Automated matching is not yet available.

The homepage, `/opportunities`, `/how-it-works`, `/login`, `/sign-up`, and
`/verify-email` support English, Dutch, and Spanish. The canonical auth paths are
`/login`, `/sign-up`, and `/verify-email`; Dutch URL aliases are not supported.
Reusable UI lives in `src/components/opportunities/OpportunityCard.tsx` and
`src/components/how-it-works/HowItWorksSteps.tsx`.

## Nearby search and maps

On `/opportunities`, **Use my location** requests browser permission only after a
click (HTTPS or localhost required). Coordinates stay in component memory and can
be forgotten; they are not sent to the signup API or stored in local storage.
Listings with coordinates sort by straight-line distance; entries without
coordinates remain visible when a distance radius is selected. The city/area text
filter works without permission; it is not a geocoding service.

Vacancy coordinates come from each listing and are not independently verified.

The optional map uses Leaflet and OpenStreetMap raster tiles, loaded only when
**Show map** is clicked. The tile service receives the visitor's IP and visible
map area, but we do not send it their exact coordinates or draw their location.
The cards remain usable without map tiles or location permission.

Provider boundaries:

- `src/services/location.ts`: provider-independent coordinates and distance math.
- `src/hooks/useUserLocation.ts`: browser location permission and request lifecycle.
- `src/components/maps/MapView.tsx`: public map interface (`MapMarker`/`MapViewProps`)
  and lazy provider selection. It accepts arbitrary labelled points, so personnel
  listings can reuse it when that data is available.
- `src/components/maps/OpenStreetMapProvider.tsx`: all Leaflet and tile-service
  details. To use Google Maps or Apple MapKit, implement the same props in a new
  provider and switch the lazy import in `MapView.tsx`; search and distance logic
  need not change. Also update the map privacy copy for the selected service.

Before scaling beyond demo traffic, review the
[OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
and choose an appropriate hosted tile service. The public service has no SLA;
do not add bulk downloading or offline prefetching.

`bun test` covers localized role/employment-type search, provider-independent
distance behavior, and demo-coordinate checks.

## Code quality

This project uses [Oxlint](https://oxc.rs/docs/guide/usage/linter) for fast linting and [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) for formatting.

- `bun run lint` checks for lint issues.
- `bun run lint:fix` applies available lint fixes.
- `bun run format` formats the project.
- `bun run format:check` verifies formatting without changing files.

### Git hooks with prek

Install [prek](https://prek.j178.dev/) once, then activate the hooks in each clone:

```sh
bun install
prek install
prek run --all-files
```

The pre-commit hooks check formatting with Oxfmt and lint staged JavaScript and
TypeScript files with Oxlint. They do not modify files automatically. If a check
fails, run `bun run format` or `bun run lint:fix`, review and stage the changes,
then commit again.

Run `prek run --all-files` to check the whole repository manually. Dependencies
must be installed locally; the hooks use the project's existing tools without
downloading packages. GitHub Actions also runs lint, formatting checks, tests,
and the production build, since local hooks can be skipped.

## Signup and login

Start at `/sign-up` and choose **Find work** (`/sign-up/work`) or
**Hire for a practice** (`/sign-up/practice`) before choosing email or Google.
Both methods collect details for the chosen role. A new practice is unverified,
with a pending ownership claim.

- **Email:** `POST /api/auth/register` creates an inactive account and sends a
  verification email. Open the link to `/verify-email?token=…` and confirm to
  submit the token to `POST /api/auth/verify-email`. The page can also request a
  new link through `POST /api/auth/resend-verification`. Verification activates
  the account but does not sign it in; return to `/login` afterward. Django
  prints links to the terminal with the local console email backend and uses the
  configured SMTP transport in production.
- **Google:** The browser opens Django's `/api/auth/google/start` with
  `intent=signup` and `role=professional` or `role=practice`. After the backend
  callback, a new user returns to the selected role's `/profile` step without
  entering a password. `GET /api/auth/google/signup` checks the pending browser
  session, and CSRF-protected `POST /api/auth/google/signup` creates the account
  and role details and signs the user in. An expired or missing session requires
  restarting signup.

Returning users go directly to `/login`. Google login uses `intent=login` and
only signs in an existing linked account. The frontend checks `/api/auth/me`
following the Google login redirect. Matching email addresses do not link accounts.

### Browser API configuration

Set `VITE_API_URL` to the browser-accessible Django API origin, without `/api`.
For local work, use `http://localhost:8000` with the frontend at
`http://localhost:5173`; do not mix `localhost` and `127.0.0.1`. For deployed
browsers, use same-site HTTPS origins such as `https://dentalfind.nl` and
`https://api.dentalfind.nl`, not the default `workers.dev` frontend URL with the
`dentalfind.nl` API. Django session and CSRF cookies rely on this pairing.

For cross-origin requests, configure the exact frontend origin (scheme, host,
and port, if any) in Django's `DJANGO_CORS_ALLOWED_ORIGINS`. Django also trusts
those origins for CSRF and accepts additional CSRF-only origins via
`DJANGO_CSRF_TRUSTED_ORIGINS`. The frontend sends credentials and obtains an
`X-CSRFToken` value from `/api/auth/csrf` for protected writes. CORS and CSRF
settings do not make cross-site cookies available.

### Google feature gate and rollout

`VITE_GOOGLE_LOGIN_ENABLED=true` at build time enables Google on both signup and
login; leave it off for email-only operation. For local builds, set public Vite
variables in the frontend `.env.local`. Set Django's `DJANGO_FRONTEND_URL` to the
frontend origin and register the exact `DJANGO_GOOGLE_OAUTH_REDIRECT_URI` with
Google (e.g. `http://localhost:8000/api/auth/google/callback` locally). Django owns
the callback and credentials; never put OAuth secrets in frontend variables.

Roll out the backend contract and migrations before the dependent frontend.
Before enabling Google for users, verify new signup and returning sign-in with an
authorized test account using the intended origins and registered callback. Also
verify delivery, confirmation, and resend with the configured mail transport.
