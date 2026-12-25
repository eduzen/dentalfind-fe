# Backend API contract

The Django Ninja backend contract is committed at `../dentalfind/docs/openapi.json`.
Orval reads that snapshot to generate the frontend API client and types:

```sh
bun run api:generate
bun run build
```

Generation is explicit; ordinary builds do not need a running backend or regenerate
the client. Commit the backend OpenAPI snapshot with backend API changes, then
regenerate `src/api/generated/` in this repository. Never hand-edit generated files.

## Frontend usage

Orval generates TanStack Query hooks, query-key helpers, API functions, and models.
Use generated query keys when invalidating cached API data after mutations.
Handwritten feature services may use the shared `src/api/client.ts` transport.

All requests include session credentials by default. `apiFetchWithCsrf` obtains a
fresh token from `/api/auth/csrf` and adds `X-CSRFToken` to mutations. This matters
because login creates a Django session and protected API endpoints use Django
session authentication.

`VITE_API_URL` defaults to `http://localhost:8000`; generated API paths include the
`/api/` prefix. For local development, the backend allows `http://localhost:5173`
through `django-cors-headers`. Set `DJANGO_CORS_ALLOWED_ORIGINS` to the explicit
frontend origin in other environments; wildcard origins are not compatible with
credentialed requests.

Non-success responses throw `ApiError`, whose `status` and `data` preserve the
backend response. Cancellation signals are forwarded to fetch. Empty responses
return `undefined`. The client is intended for JSON/text APIs; add explicit
binary/stream handling before generating endpoints that return files or streams.

The root TanStack Query provider uses a 30-second stale time, retries non-4xx query
failures at most twice, and does not retry mutations. Opportunity listings and
applications use the live backend API. Signup remains a mock flow until it is
connected to the registration and email-verification endpoints.

Generated types do not validate responses at runtime. Keep Zod for form validation
and add runtime response validation separately if needed.

## Checks

- `bun test` runs request-layer and query-default tests in `tests/` using Bun's
  built-in runner.
- After a backend schema update: run `bun run api:generate`, `bun run build`, and
  review the generated diff. CI can also regenerate to detect stale output.
