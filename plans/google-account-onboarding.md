# Google sign-in and role-first signup

## Context

Signup already asks whether the person is a dental professional or represents a practice, then uses a mock email/password flow. The login page has a feature-gated Google button, but Django’s callback creates users without a profile and always returns to login. Make both signup methods real for both roles, and keep returning sign-in direct.

## Approach

- **Signup:** On `/sign-up`, choose **Find work** or **Hire for a practice** first, then choose Google or email. Keep the existing role URLs and forms. Google skips password entry; email creates the account and selected profile, then asks the user to verify their email before signing in.
- **Google signup:** Django binds the validated intent and role to its existing OAuth attempt. A new verified Google identity becomes a short-lived pending signup in the Django session, not a database user yet. Return to the fixed role-specific profile screen. Completion reads the identity and role from the session, creates the user and chosen profile or practice ownership in one transaction, then signs in. Successful retries must not create duplicates. Refresh can resume while the pending session is valid; expiry and cancellation offer a safe restart. Never put identity claims or tokens in the redirect URL.
- **Login:** Keep email/password and Google directly available. Google login signs in existing linked users only; an unknown identity gets a clear create-account path without creating a row. If a linked user chooses Google signup, sign them in without overwriting their profile or role. Preserve the existing no-link-by-email rule; offer password login when appropriate without disclosing unrelated account information.
- **Email and profile data:** Use backend registration, email verification, and resend endpoints. Add a localized `/verify-email` page with an explicit confirm action. Show localized, actionable errors and only show success after the server confirms the relevant operation. Use stable profession values and translated labels; add any missing existing signup choices to the profile taxonomy without adding affiliation permissions.

## Files to modify

- Frontend: `src/components/signup/` (choice, method/credentials, profile forms, copy, and tests), `src/components/login/LoginPage.tsx` and login copy, `src/App.tsx`, new verification page, and `src/services/authApi.ts` / signup service. Replace mock signup usage. Refresh the OpenAPI snapshot and generated client. Preserve EN/NL/ES and both appearance modes.
- Backend (`../dentalfind`): `apps/accounts/{google_oauth,api,schemas,services}.py`, account/OAuth tests, and `apps/profiles/{models,schemas}.py` plus an additive migration for missing profile choices. Update OpenAPI and local setup docs in both repos; no automatic deployment or secret changes.

## Reuse

- Existing role-choice routes and profile forms in `src/components/signup/`, and Django session checks in `src/components/login/LoginPage.tsx` and `src/api/client.ts`.
- Django’s existing Google OAuth integration and allowlisted frontend base URL in `../dentalfind/apps/accounts/google_oauth.py`; extend the workflow without replacing its protocol checks.
- `register_user` in `../dentalfind/apps/accounts/services.py` already creates either `ProfessionalProfile` or a practice and owner membership transactionally. Extract/reuse that provisioning logic for Google so both signup methods follow the same ownership and listing rules. Keep password verification behavior specific to email signup.
- `/api/auth/register`, `/api/auth/verify-email`, and `/api/auth/resend-verification` already exist. Django email already links to `/verify-email`; the frontend page is missing.

## Steps

- [x] Align frontend profile fields with backend schemas. Preserve existing profile values; add missing profile choices separately from practice affiliation roles. Share transactional user/profile or practice-owner provisioning between registration paths.
- [x] Extend Google start/callback with server-validated login/signup intent and role, fixed redirect destinations, and a short-lived pending signup. Add a pending-status endpoint and CSRF-protected completion endpoint; validate exclusivity, expiry, retry behavior, and session ownership. Keep existing session login for linked users.
- [x] Ship role-first Google/email choice and profile completion, direct login, real email registration, verify/resend UI, and localized failure and recovery paths. Hide Google where the existing feature flag is off.
- [x] Regenerate API contracts, document browser origins/redirect and email settings for local and deployed environments, and add backend and frontend regression tests.

## Verification

- [x] Backend: run Django checks, migration checks, and tests using `uv`. Verify login never provisions, Google signup creates no user before completion, successful completion persists the right profile/ownership once, existing email collisions do not link, and expired, canceled, mismatched-role, or duplicate submissions are handled safely.
- [x] Frontend: run Bun tests, build, lint, and formatting. Exercise both signup methods for both roles, email verification/resend and returning login, callback refresh/recovery and feature-disabled fallback, keyboard and mobile layouts, translations, and both appearance modes.
- [ ] Verify with a local Django/frontend pair and mocked provider responses. Before marking live OAuth verified, do one real Google signup and returning sign-in using an authorized test account and configured redirect/session settings; also verify an email link using the configured mail transport. Roll out the backend contract before the dependent frontend, keeping Google gated until the live smoke test passes.
