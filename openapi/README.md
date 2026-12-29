# Dentalfind API contract

[`openapi.json`](../openapi.json) is a copy of the Django backend's committed
`docs/openapi.json`. The copy is the input to Orval and is kept byte-for-byte
rather than reformatted. To update it from a sibling backend checkout:

```sh
# In ../dentalfind, run `just openapi` if the backend schema changed.
cp ../dentalfind/docs/openapi.json openapi.json
bun run api:generate
bun run test
bun run build
```

Commit the snapshot and any frontend adaptations together. Generated functions,
React Query hooks and models live under `src/api/generated/`; that directory is
ignored and must not be edited by hand. The development, test and build scripts
regenerate it without a running backend or a schema download.

## Browser requests

Set `VITE_API_URL` to the Django origin **without** `/api`. Both apps should use
`localhost` locally (`http://localhost:5173` and `http://localhost:8000`). In
production, use same-site HTTPS hosts, such as `https://dentalfind.nl` and
`https://api.dentalfind.nl`. A `workers.dev` frontend is cross-site to the latter
and cannot rely on its Django session cookies. Django must allow the exact
frontend origin for credentialed CORS and trust it for CSRF. See the backend
README for the deployment and email settings.

`src/api/client.ts` parses JSON, forwards abort signals, and throws `ApiError`
with the HTTP status and parsed error body. Generated types do not validate
responses at runtime. Session requests include cookies; `src/api/session.ts`
fetches a fresh `/api/auth/csrf` token for each protected write, so it never
reuses a token after Django rotates it. Public listings and email registration
and verification don't need cookies.

Google redirects are browser navigations described in the backend README, not
JSON operations in the snapshot. Google login and role-first signup are gated by
`VITE_GOOGLE_LOGIN_ENABLED`. Keep the flag off until the Google callback, CORS and
session cookies have been tested with a real provider account.

The `/practices` discovery page uses the nearby practice search endpoint, which
returns a five-result guest preview and paginated results for signed-in accounts.
Practice management and location-catalog endpoints are available in the generated
client but do not yet have dedicated frontend screens.
