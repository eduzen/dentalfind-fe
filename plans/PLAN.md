# Fast, app-wide dark mode

## Context

The current light UI is too bright. Provide a dark appearance on first visit for users whose devices prefer it, plus an easy manual choice that carries across pages and visits. Keep the existing light appearance and workflows intact.

## Approach

Use one app-wide appearance preference (System, Light, Dark) and semantic CSS color tokens, with no new dependencies. System is the default and follows device changes; Light and Dark override it. Set the stored override on the document root before the app loads. Use CSS `color-scheme` and `prefers-color-scheme` for the default so browser controls and the page agree on the theme without a JavaScript media listener.

## Files to modify

- `index.html`, `src/App.tsx`, and new `src/hooks/useTheme.ts`: restore the saved override early, share preference across route branches, and tolerate unavailable storage.
- New `src/components/layout/ThemeSelect.tsx` plus `src/components/layout/{PublicLayout,SiteHeader}.tsx`, `src/components/login/LoginPage.tsx`, and `src/components/signup/SignupPage.tsx`: one appearance select near the language selector in each header. Keep its label and options together in the shared component for EN, NL, and ES.
- `src/index.css` and `src/App.css`: root palette, shared components, and homepage.
- `src/components/public-pages.css`, `src/components/signup/signup.css`, `src/components/login/login.css`, and `src/components/maps/maps.css`: page surfaces, forms, and app-controlled map chrome.

## Reuse

- `src/App.tsx` already owns app-wide routing and language state; login and signup bypass `PublicLayout`, so a control in the public header alone would miss those routes.
- Follow `src/hooks/useLanguage.ts` for validated, guarded preference storage; reuse the native select pattern in `SiteHeader`, `LoginPage`, and `SignupPage` and existing responsive header styles.
- Login already imports `signup.css`; theme shared auth surfaces there once. Leave login and signup state, routing, and `src/services/mockSignupApi.ts` unchanged.
- Theme map containers, controls, and popups; leave OpenStreetMap tile imagery, attribution, and provider unchanged. Leave photos unchanged.

## Steps

- [x] Bootstrap a validated saved override before app rendering; have the hook initialize from that root state and update the root immediately on selection. Choosing System removes the override. If storage is blocked, the control still works for the open page.
- [x] Add the localized native select to all three headers; keep it visible and usable at the current 320px minimum width.
- [x] Preserve light values where possible and define a dark palette for page backgrounds, cards, text, borders, brand accents, and interactive and feedback states. Replace bright app-owned backgrounds and gradients as needed; use paired foreground/background tokens for contrast.

## Verification

- [x] Run `bun run lint`, `bun run build`, and `bun run format:check`.
- [x] In a browser, check `/`, `/opportunities`, `/how-it-works`, `/login`, and signup choice, credentials, and profile screens in both modes. Include map and list views, dropdowns, form errors, hover, and keyboard focus.
- [x] Check fresh visits with an emulated light and dark OS, live OS changes in System, explicit overrides in either OS mode, persistence on reload and direct navigation, and reset to System. With a saved dark override, check a throttled reload for a light flash.
- [x] Verify keyboard use and translated labels on desktop and at 320px; spot-check text contrast (4.5:1 for normal text) and visible focus in dark mode.
