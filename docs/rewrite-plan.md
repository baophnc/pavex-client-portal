# Customer Web Rewrite Plan

## Goal

Rebuild the customer portal incrementally without copying legacy architecture blindly. Each part must be independently reviewable, testable, and committed before the next part begins.

The Kotlin/Spring Boot backend remains responsible for business rules, persistence, authentication, and final authorization. Next.js is the presentation layer and, where needed, a thin Backend for Frontend (BFF).

## Findings from the legacy portal

The legacy reference currently contains these implemented route groups:

- Authentication: login, registration, email verification, forgot password, and reset password.
- Public service pages: tracking, post offices, packing guide, prohibited goods, and support.
- Content pages: home, about, blog, careers, and contact.
- Customer placeholders: dashboard and notifications.

Navigation also advertises routes that are not implemented in the legacy app:

- `/pricing`
- `/orders`
- `/orders/new`
- `/addresses`
- `/profile`
- `/profile/complete`
- `/claims`
- `/unauthorized`

Several existing areas still use mock data or incomplete behavior:

- Tracking does not call the backend yet.
- Contact submission is a TODO.
- Logout in the user menu is a TODO.
- Blog, careers, post offices, support, prohibited goods, packing, and most company content are mock-backed.
- Redux only stores chat state, so a global Redux provider is not justified for the new app.
- TanStack Query is mounted globally even though most pages can load on the server.
- Axios logs every request and response and reads JWTs from JavaScript-accessible cookies.

## Target application structure

```text
app/
  (marketing)/        Public and SEO-oriented routes
  (auth)/             Sign-in and account recovery routes
  (customer)/         Authenticated customer routes
  api/                BFF endpoints only when a browser-safe boundary is needed
components/
  ui/                 Generated and maintained UI primitives
  layout/             App shell components
features/
  <feature>/          Feature UI, schemas, and feature-specific helpers
lib/
  api/                Server API client, contracts, and error mapping
  auth/               Session and authorization helpers
  env/                Environment parsing
  utils/              Framework-independent utilities
```

Server Components are the default. Client Components are placed at the smallest interactive boundary. Shared providers are introduced only after a concrete feature needs them.

## Kotlin integration boundary

### Verified backend baseline

The local `core-api` reference was reviewed at commit `61b6327` on its `feature/partners-address` branch. It is a .NET 10 modular monolith with these currently registered modules:

- Identity: registration, email verification, login, Google login, refresh, logout, password recovery, current profile, roles, status, and permission-based authorization.
- Partners: provinces, wards, customer addresses, merchant profiles, and merchant administration.

The local API Gateway is `http://localhost:8080`. Auth and Identity OpenAPI specs are exposed through `/openapi/auth` and `/openapi/identity` when Springdoc is enabled.

Browser code uses the same-origin Next.js boundary. The BFF calls the Kotlin API Gateway and keeps tokens out of browser JavaScript.

Current customer-facing endpoints include:

| Area | Method and path | Authorization |
| --- | --- | --- |
| Register | `POST /api/v1/auth/register` | Public |
| Verify email | `POST /api/v1/auth/verify-email` | Public |
| Resend verification | `POST /api/v1/auth/resend-verification` | Public, rate limited |
| Login | `POST /api/v1/auth/login` | Public, rate limited |
| Google login | `POST /api/v1/auth/google` | Public, rate limited |
| Refresh | `POST /api/v1/auth/refresh` | Public with refresh token |
| Logout | `POST /api/v1/auth/logout` | Public with refresh token |
| Forgot password | `POST /api/v1/auth/forgot-password` | Public, rate limited |
| Reset password | `POST /api/v1/auth/reset-password` | Public |
| Current profile | `GET /api/v1/auth/me` | Bearer token |
| Update profile | `PATCH /api/v1/auth/me/profile` | Bearer token |
| Provinces | `GET /api/v1/locations/provinces` | Public |
| Province wards | `GET /api/v1/locations/provinces/{provinceCode}/wards` | Public |
| Ward detail | `GET /api/v1/locations/wards/{wardCode}` | Public |
| Customer addresses | Not implemented in the current Kotlin services | — |

Shipment tracking, orders, pricing, claims, post-office lookup, notifications, CMS content, and chat are not implemented in the reviewed backend yet.

### Legacy/backend contract mismatches

The legacy frontend contract must not be copied because it differs from the current API:

- Login and refresh return `{ accessToken, refreshToken }` directly, not a `{ data: ... }` envelope.
- Registration accepts only `email` and `password`, and returns `{ id, email, status, emailVerified, emailVerificationRequired, createdAt }`.
- Email verification accepts `{ token }`; it is not an email/OTP/purpose payload.
- Password reset accepts `{ token, newPassword }`; there is no separate verify-OTP endpoint.
- Resend uses `/resend-verification`, not `/resend-otp`.
- Current profile uses `/auth/me`, not `/auth/profile`.
- Profile updates use `/auth/me/profile`, not `/users/profile`.
- Address, shipment, billing, merchant, notification, pricing, tracking, and network UI remain present, but their Kotlin services/routes are not implemented yet.
- The access token contains only `sub` and `jti`. It does not contain role, account status, or `profileCompleted`, so the legacy proxy decoding logic is invalid.
- Most successful responses are direct DTOs. Errors may be Problem Details or small `{ code, message }` payloads depending on the endpoint.

### API contract

The Kotlin Gateway Swagger/OpenAPI documents are the source of truth for request and response types.

Until the contract is available, no speculative API DTO package will be added.

### Request flow

Use one of these paths intentionally:

1. Server Component to the Kotlin Gateway for page reads.
2. Server Action or Route Handler to the Kotlin Gateway for authenticated mutations.
3. Browser to a same-origin Next.js Route Handler when cookies or secrets must stay server-only.
4. Browser directly to external storage only for a short-lived presigned upload URL.

Next.js Route Handlers are not a replacement backend. Business validation and authorization remain in Kotlin services.

### Authentication

The Kotlin Auth service returns `accessToken` and `refreshToken` in the response body. The rewrite must not expose either token to browser JavaScript.

Verified session flow for the current Kotlin auth contract:

1. The browser submits credentials to a same-origin Next.js endpoint or Server Action.
2. Next.js calls the Kotlin authentication endpoint through the Gateway.
3. Tokens are stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies on the server.
4. Server-side API requests attach the access token.
5. Refresh is centralized in the server API layer.
6. Logout removes both cookies server-side and revokes the refresh token in Kotlin Auth.

`proxy.ts` may perform optimistic redirects, but protected pages and mutations must validate the session again. Kotlin services must always enforce authorization independently.

### Errors and observability

- Convert Kotlin Problem Details responses into one application error shape.
- Do not return backend stack traces or token details to the browser.
- Attach a correlation/request ID when the backend supports one.
- Log failures on the server; avoid unconditional browser request logging.

## Migration order

| Part | Branch | Deliverable | Backend dependency |
| --- | --- | --- | --- |
| 1 | `chore/project-foundation` | Scaffold, tooling, rewrite plan, environment contract | None |
| 2 | `feature/app-shell` | Brand tokens, responsive header/footer, route groups | None |
| 3 | `feature/auth-session` | Server API client, secure token cookies, refresh, logout, current user | Auth contract |
| 4 | `feature/login` | Login page and form states | Auth contract |
| 5 | `feature/register-verification` | Registration and email verification | Auth contract |
| 6 | `feature/password-recovery` | Forgot and reset password flows | Auth contract |
| 7 | `feature/customer-profile` | Current profile and profile update | Customer contract |
| 8 | `feature/customer-addresses` | Provinces, wards, and customer addresses | Partners contract |
| 9 | `feature/merchant-profile` | Merchant onboarding and profile | Partners contract |
| 10 | `feature/shipment-tracking` | Tracking form and result states | Tracking contract, not available yet |

The order can change when backend contracts become available, but a branch must not mix unrelated parts.

## Git workflow

- Base branch: `develop`.
- Foundation/configuration: `chore/<scope>`.
- Product work: `feature/<scope>`.
- Bug fixes: `fix/<scope>`.
- Code-only restructuring: `refactor/<scope>`.
- Create the next branch only after the previous branch is reviewed and merged into `develop`.
- Do not commit `_legacy-reference`, build output, local package stores, or secrets.
- Use one focused conventional commit per completed part when practical.

Example commits:

```text
chore: establish customer web foundation
feat: add responsive application shell
feat: integrate shipment tracking
fix: refresh expired customer sessions
```

## Definition of done for each part

A part is complete only when:

- Its scope and acceptance behavior are explicit.
- Loading, empty, error, and success states are handled where applicable.
- Responsive and keyboard behavior is checked.
- No secret or token is shipped to the client bundle.
- ESLint and TypeScript checks pass.
- Production build passes.
- Relevant tests pass or the missing test layer is documented.
- The branch contains no legacy reference files or unrelated changes.
- A focused commit is created and handed off for review.

## Backend information still needed

Before implementing authentication or the first backend-dependent feature, confirm:

- Whether the frontend should generate contracts from the Development OpenAPI URL or a committed CI artifact.
- Production/staging API origins and certificate setup.
- Whether Kotlin Auth will eventually set secure cookies itself or Next.js will remain the cookie bridge.
- Whether CORS will be added for any intentional direct-browser requests.
- A consistent error contract for validation and business-rule failures.
- Correlation ID/header conventions.
- Contracts for tracking, orders, pricing, claims, notifications, and content as those modules are implemented.
