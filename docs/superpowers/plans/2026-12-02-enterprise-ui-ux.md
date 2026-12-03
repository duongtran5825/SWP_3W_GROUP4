# Enterprise UI/UX Implementation Plan

> **For agentic workers:** Implement this plan task by task. Preserve all uncommitted project changes.

**Goal:** Bring the routed Sports Center screens and authentication flows to a consistent, responsive enterprise interface.

**Architecture:** Keep React/Ant Design and the current route registry. Add a final semantic stylesheet backed by the existing light/dark palettes, then adjust the active page components for responsive layouts. Add password reset routes to the existing Express auth module using its current Prisma token table, settings and mailer.

**Tech Stack:** React 19, Ant Design 6, React Router 7, TanStack Query, Express 5, Prisma, MySQL.

**Spec:** `docs/superpowers/specs/2026-12-02-enterprise-ui-ux-design.md`

## Global Constraints

- Keep React and JavaScript/JSX; do not use Python.
- Source files stay within the project limit of 200 lines; functions stay within 60 JS / 80 JSX lines.
- Use Ant Design forms, `App.useApp()` feedback, TanStack Query, and the existing `http` service.
- Use `PERMISSIONS.*` and preserve API-owned prices, states, permissions and enrollment outcomes.
- Read environment values through `src/config/env.js`; read business durations through `settingService.getValue(SETTING_KEYS.X)`.
- Reuse the existing `password_reset_tokens` model; do not add a migration or log plaintext reset tokens.
- Preserve current uncommitted changes and avoid unrelated backend or route work.

## Review Focus

- Mobile viewports must expose primary actions and states without clipped table columns or overlapping filters.
- Reset requests must return the same public result whether an account exists or not.
- Expired, used, malformed and missing reset tokens must not allow a password change.
- Password reset requests must obey the existing cooldown and configured expiry settings.
- Light and dark palettes must keep text, focus rings and status colors readable.

---

### Task 1: Align the shared visual system

**Files:**
- Modify: `core/fe/src/theme/palettes.js`
- Modify: `core/fe/src/theme/theme.js`
- Create: `core/fe/src/styles/enterpriseExperience.css`
- Create: `core/fe/src/styles/enterpriseWorkspace.css`
- Create: `core/fe/src/styles/enterpriseAuth.css`
- Create: `core/fe/src/styles/enterpriseResponsive.css`
- Modify: `core/fe/src/main.jsx`
- Modify: `core/fe/src/layouts/AuthLayout.jsx`

**Interfaces:** Keep the existing `createAppTheme(mode)` and `ROUTES` contracts. CSS tokens must follow the active `data-theme` palette.

- [x] Define one semantic token map for canvas, surface, text, muted text, border, action, focus and state colors; remove stale blue/navy token values that conflict with the current teal palette.
- [x] Load the new stylesheet after existing layers and reduce shell, card and auth decoration to the approved restrained style.
- [x] Keep navigation and page content structure intact while aligning spacing, typography, surfaces and focus treatment.

**Check:** Reviewed both palettes and confirmed the semantic CSS tokens use active theme values.

### Task 2: Make active workspace screens responsive

**Files:**
- Modify: `core/fe/src/pages/dashboard/StarterHomePage.jsx`
- Modify: `core/fe/src/pages/courses/OpenClassCards.jsx`
- Modify: `core/fe/src/pages/courses/ClassDetail.jsx`
- Modify: `core/fe/src/pages/courses/ClassList.jsx`
- Modify: `core/fe/src/pages/courses/ManageClassTable.jsx`
- Modify: `core/fe/src/pages/courses/ResourceCatalogTable.jsx`
- Create: `core/fe/src/pages/courses/ResourceCatalogActions.jsx`
- Create: `core/fe/src/pages/courses/ResourceCatalogMobileCards.jsx`
- Create: `core/fe/src/pages/payments/InvoiceListFilters.jsx`
- Create: `core/fe/src/pages/payments/InvoiceListResults.jsx`
- Create: `core/fe/src/pages/payments/InvoiceMobileCards.jsx`
- Modify: `core/fe/src/pages/payments/InvoiceListPage.jsx`
- Modify: `core/fe/src/pages/payments/InvoiceDetailPage.jsx`
- Modify: `core/fe/src/pages/payments/invoices.css`
- Modify: `core/fe/src/styles/enterpriseExperience.css`

**Interfaces:** Preserve existing page props, service calls, query keys, route paths and permission checks.

- [x] Reduce dashboard hero height and put current permission-aware shortcuts first; do not invent metrics.
- [x] Tighten class list and details while keeping schedule, capacity, fee and state visible.
- [x] Add mobile summaries with primary state/action for management and resource tables; keep desktop tables for comparison.
- [x] Stack invoice filters at narrow widths and expose invoice status, amount and date in mobile summaries.
- [x] Keep class editor and invoice detail layouts readable in a single column at narrow widths.

**Check:** Frontend build passed. Reviewed dashboard, class list, class management, resources and invoices on desktop; spot-checked management and resource cards at 360 px.

### Task 3: Add registration and password reset screens

**Files:**
- Create: `core/fe/src/pages/auth/RegisterPage.jsx`
- Create: `core/fe/src/pages/auth/ForgotPasswordPage.jsx`
- Create: `core/fe/src/pages/auth/ResetPasswordPage.jsx`
- Modify: `core/fe/src/router/AppRouter.jsx`
- Modify: `core/fe/src/layouts/AuthLayout.jsx`
- Modify: `core/fe/src/styles/enterpriseExperience.css`

**Interfaces:** Use existing `auth.service.register`, `requestPasswordReset`, `validatePasswordReset` and `confirmPasswordReset`; use existing route constants.

- [x] Add registration fields for full name, email, optional phone, password and confirmation; preserve API errors and show a real success state.
- [x] Add a neutral forgot-password confirmation and handle API errors without implying delivery to a known account.
- [x] Validate reset tokens before showing the new password form; handle expired links and successful reset clearly.
- [x] Register all public auth routes inside `AuthLayout` and preserve the existing login links.

**Check:** Frontend build passed. Reviewed login, registration, forgot-password and expired-reset states at desktop and phone widths.

### Task 4: Implement the missing password reset API

**Files:**
- Modify: `core/be/src/modules/auth/auth.validation.js`
- Modify: `core/be/src/modules/auth/auth.controller.js`
- Modify: `core/be/src/modules/auth/auth.service.js`
- Modify: `core/be/src/modules/auth/auth.routes.js`
- Modify: `core/be/src/common/mail/mailer.js`
- Create: `core/be/src/modules/setting/setting.service.js`

**Interfaces:** Add request, validate and confirm operations matching the existing FE service payloads: `{ email }`, `{ token }`, and `{ token, password }`.

- [x] Validate normalized email, token and password fields using existing account validators.
- [x] Generate random reset tokens, persist only a SHA-256 hash in `password_reset_tokens`, and set expiry from `PASSWORD_RESET_TTL_MINUTES`.
- [x] Enforce `EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS` for repeat requests and return a generic success response for unknown emails.
- [x] Send a reset URL through `sendMail` using `APP_BASE_URL` and `PASSWORD_RESET.RESET_PATH`; omit sensitive email content from development logs.
- [x] Validate unused, unexpired token hashes before showing or accepting a password change; mark the token used in the same database transaction as the password update.
- [x] Apply the existing auth rate limit to all reset operations and return standard API responses/errors.

**Check:** Backend lint passed. Reviewed route/service flow against the existing Prisma fields and shared settings keys.

### Task 5: Review the finished experience

**Files:** No new source files.

- [x] Run workspace lint and frontend build; record exact outcomes.
- [x] Review active desktop screens with populated content; spot-check representative phone layouts and all auth routes.
- [x] Review visible content and permission-aware actions; confirm focused phone layouts replace clipped desktop tables with record cards.
- [x] Run Impeccable's changed-surface detector from `core/fe`; it returned no findings after the final visual pass.
