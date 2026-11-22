# BConnect v2 Security Audit

**Repository:** `njogu26713-commits/bconnect-v2`

**Audit date:** 2026-10-28

**Assessment type:** Read-only source-code, configuration, dependency, and recent-history review. No production credentials or database access were used, and no destructive live testing was performed.

**Remediation update:** The repository has since been hardened in the working tree. Payment auto-completion was removed, M-Pesa callbacks now require a matching pending checkout and payment details, 2FA was throttled and switched to cryptographic codes, protected account/file/upload/transaction paths were tightened, security headers were restored, and direct vulnerable dependencies were upgraded or downgraded. A final `npm audit --omit=dev` reports **0 high, 0 critical, 4 moderate, and 1 low** vulnerabilities. Frontend XSS cleanup and the remaining moderate dependency upgrades still require a dedicated compatibility pass.

## Executive summary

The repository contains several high-risk issues that should be addressed before treating the application as a trustworthy marketplace and payments platform. The most severe is the public `/stk-push` endpoint: it accepts attacker-controlled payment/order data and immediately stores a `COMPLETE` order with `auto_succeeded: true`, without authentication, an M-Pesa request, or callback verification. This enables anyone to manufacture successful orders and can also satisfy downstream paid-listing checks.

The application also stores JWTs in browser `localStorage`, has a brute-forceable 2FA verification endpoint, exposes uploaded GridFS files by identifier without authorization, permits unauthenticated profile creation with seller/landlord roles through a legacy endpoint, and uses many unescaped database/user values in `innerHTML` templates. The dependency tree reports **1 critical, 13 high, and 3 moderate** vulnerabilities in the current lockfile, including direct dependencies such as `axios`, `compression`, `multer`, `nodemailer`, `sharp`, and `africastalking`.

## Findings

### CRITICAL — Unauthenticated payment completion / payment bypass

**Evidence:** `server.js:786-935`

`POST /stk-push` has no authentication middleware. It accepts `amount`, `item`, `seller_id`, `product_id`, `buyer_id`, `property_id`, and `buyer_email` from the request body. It then inserts an order with:

```js
payment_status: 'COMPLETE',
status: 'completed',
mpesa_response: { auto_succeeded: true }
```

The endpoint also invokes `updateOrderStatus(orderId, 'COMPLETE', ...)` and inserts a completed transaction. There is no M-Pesa STK request in this path and no server-side reconstruction of the amount or item from a trusted catalog record.

**Impact:** An unauthenticated attacker can create arbitrary successful orders, forge buyer/seller/property associations, trigger notifications and receipts, and potentially use the resulting completed order to pass paid-post or renewal checks. This is a direct integrity and financial-control failure.

**Remediation:** Remove the auto-success path from production. Require authentication where appropriate, derive buyer identity from the verified token, derive price and seller/product/property ownership from server-side records, create orders as `PENDING`, call the real M-Pesa API, verify the callback against a server-created order, enforce idempotency, and transition to `COMPLETE` only after verified payment. Do not accept `payment_status`, seller identity, buyer identity, or payable amount from the client.

### HIGH — Paid listing submission trusts a client-supplied completed order

**Evidence:** `server.js:6382-6464`

`POST /api/seller/submit-item-paid` checks only that an order with the supplied `orderId` exists, has `payment_status === 'COMPLETE'`, and has an amount equal to the client-supplied `paymentAmount`. It does not verify that the order belongs to the authenticated seller/user, that the order was for this listing, or that it has not already been consumed.

**Impact:** Combined with the public auto-completing payment endpoint, an attacker can create a completed order and use it to publish an automatically active paid listing. Even after payment is fixed, an order-reuse or cross-user association issue remains.

**Remediation:** Bind orders to `req.userId`, product/listing type, exact server-calculated fee, and a one-time fulfillment record. Atomically mark the order as consumed during fulfillment.

### HIGH — 2FA verification is brute-forceable and uses weak code generation

**Evidence:** `server.js:5927-5962`

`POST /api/auth/login/2fa` is not covered by the login rate limiter. It accepts a user-controlled `pendingUserId` and a six-digit code, has no attempt counter or lockout, and uses `Math.random()` to generate the code at `server.js:5878`.

**Impact:** An attacker who knows or can obtain a pending user ID can make unlimited online guesses against a 900,000-value code. A successful guess issues a normal seven-day JWT.

**Remediation:** Apply a strict per-IP and per-account limiter to both password and 2FA steps; cap attempts and invalidate the challenge after failures; use `crypto.randomInt(100000, 1000000)`; bind the challenge to a random opaque challenge ID rather than exposing the user ID; and issue the final token only once.

### HIGH — Sensitive files are retrievable without authentication or ownership checks

**Evidence:** `server.js:225-257`

`GET /api/files/:id` streams any GridFS file for a syntactically valid Mongo ObjectId. It does not require authentication and does not verify the requesting user is entitled to the file. The response is publicly cacheable for one year.

**Impact:** Anyone who obtains or guesses a file ID can retrieve uploaded images/videos or other uploaded content. If non-public documents are ever stored in the same bucket, this becomes a direct confidentiality issue.

**Remediation:** Require authentication for private files, store an owner/listing reference with each upload, authorize access before streaming, use short-lived signed URLs for private media, and avoid public immutable caching for access-controlled objects.

### HIGH — Unauthenticated legacy profile endpoint permits arbitrary role assignment

**Evidence:** `server.js:6066-6211`

`POST /api/profile/save-public` is explicitly unauthenticated and accepts `role` values including `seller` and `landlord`. It creates a profile and optionally hashes a supplied password. Duplicate protection relies partly on a local JSON file and is case-sensitive in places, rather than on a unique database index.

**Impact:** Attackers can mass-create unverified seller/landlord accounts and bypass the intended registration/email-verification flow. This creates account abuse and role-integrity risk and may expose functionality intended only for completed onboarding.

**Remediation:** Remove the legacy endpoint or make it an authenticated profile-update route. Use the single registration flow, always require email verification before login, enforce a unique case-insensitive email index, and never allow the client to choose privileged roles.

### HIGH — Stored/reflected XSS risk from unescaped dynamic HTML

**Evidence:** Examples include `events.html:755-786`, `housing.html:1021-1160`, and numerous templates in `admin.html`.

API/database values such as event titles, locations, organizer names, listing descriptions, image URLs, seller names, and messages are interpolated into `innerHTML` and inline event-handler attributes without consistent HTML/attribute escaping. Examples include `${ev.location}`, `${ev.organizer}`, `${s.imageUrl}`, `${s.description}`, and values inserted into `onclick` strings.

**Impact:** A malicious listing/event/profile value can execute JavaScript when rendered by visitors or administrators. If an admin session is targeted, this can lead to account actions, data theft, or administrative compromise. Image URL interpolation can also enable resource abuse and, depending on context, scriptable URL injection.

**Remediation:** Prefer `textContent`, DOM property assignment, and event listeners. Where HTML is unavoidable, use a well-maintained context-aware escaping/sanitization library and validate URL schemes with an allowlist (`https:` and approved `/api/files/` paths). Add a restrictive CSP without `frame-ancestors *`.

### HIGH — Security headers are weakened, including unrestricted framing

**Evidence:** `server.js:130-135`

The application removes `X-Frame-Options` and sets `Content-Security-Policy: frame-ancestors *`, allowing any origin to frame the application. No comprehensive security-header middleware is present.

**Impact:** The application is exposed to clickjacking, particularly dangerous for payment, account, and administrative actions. The wildcard framing policy also undermines browser isolation.

**Remediation:** Remove this middleware unless a narrowly scoped embedding requirement is proven. Use `frame-ancestors 'self'` or an explicit trusted-origin list, and add HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and a restrictive CSP. If embedding is required, protect state-changing actions with CSRF defenses and frame-busting UI controls.

### MEDIUM — JWTs are stored in localStorage and remain valid after account state changes

**Evidence:** `api-client.js:20-34`, `api-client.js:183-197`, and `server.js:606-632`

The browser stores bearer JWTs in `localStorage` under several aliases. `verifyToken` verifies only the token signature and expiry; it does not re-check that the profile still exists, is not banned/disabled, or has not had sessions revoked.

**Impact:** Any XSS can directly exfiltrate long-lived bearer tokens. Deleted, banned, or disabled accounts may retain access through existing tokens for up to seven days on routes using `verifyToken`.

**Remediation:** Prefer secure, `HttpOnly`, `SameSite` cookies with CSRF protection. If bearer tokens remain necessary, keep them in memory where practical, shorten access-token lifetime, use refresh-token rotation, and have middleware check account status/revocation for every protected request.

### MEDIUM — Upload validation relies on client-controlled MIME type and large in-memory buffers

**Evidence:** `server.js:10728-10790` and `server.js:10828-10841`

The broadcast uploader accepts files based on `file.mimetype.startsWith('image/')` or `video/`, a client-controlled value, and buffers up to 50 MB in memory. The listing video path similarly uses the supplied MIME type and original extension for storage metadata.

**Impact:** Spoofed MIME types and oversized/concurrent uploads can cause malicious content handling, excessive memory use, or denial of service. The dependency audit also identifies multiple Multer DoS advisories affecting the installed range.

**Remediation:** Upgrade Multer, enforce per-route size/count limits, inspect magic bytes with a safe media parser, re-encode images/videos, discard original filenames for storage, scan uploads, and stream to isolated storage where possible.

### MEDIUM — Client can forge transaction records

**Evidence:** `server.js:7012-7023`

`POST /api/transactions` lets any authenticated user submit arbitrary `amount`, `type`, `status`, `transaction_ref`, and `metadata`; the server stores them with the caller's user ID without linking the transaction to a verified order or payment provider event.

**Impact:** Users can create fake “completed” transaction records that may mislead dashboards, analytics, support workflows, or future business logic.

**Remediation:** Make transaction creation server-internal. Accept only a provider callback or a server-created order reference, and calculate status/amount from trusted records.

### MEDIUM — Missing security validation and resource controls on public endpoints

**Evidence:** Public registration, resend-verification, forgot-password, booking, event submission, and several AI endpoints accept large/free-form inputs. Global JSON and URL-encoded limits are 10 MB at `server.js:127-128`.

**Impact:** Abuse can cause email/SMS/API spend, database growth, log injection, regex/parser pressure, and denial of service. Several endpoints have no dedicated rate limit beyond the broad mutation limiter.

**Remediation:** Add schema validation with field length/type/enum limits, per-route rate limits and quotas, pagination, request timeouts, body limits appropriate to each route, and abuse monitoring. Rate-limit email/SMS/AI operations by account, IP, and destination.

## Dependency findings

`npm audit --omit=dev` against the checked-out lockfile reported:

- **1 critical**, **13 high**, **3 moderate** vulnerabilities.
- Direct packages implicated include `axios`, `compression`, `multer`, `nodemailer`, `sharp`, and `africastalking`.
- Transitive issues include `proxy-addr`, `body-parser`, `follow-redirects`, `form-data`, `ip-address`, `lodash`, and `ws`.

Run the following in a controlled branch, review breaking changes, and retest payment/auth/upload flows:

```bash
npm audit
npm outdated
npm audit fix
```

Do not blindly accept a major-version fix in production. Pin reviewed versions, regenerate and commit `package-lock.json`, and add dependency scanning to CI. In particular, upgrade Multer and Sharp before accepting untrusted uploads, and upgrade the networking/HTTP stack before relying on IP-based rate limits or SSRF-sensitive functionality.

## Positive controls observed

The code does hash passwords with bcrypt, uses cryptographically random reset and verification tokens, has a production check against the default JWT secret, has an application-level admin middleware for `/api/admin/*`, and has some ownership checks on landlord property routes. These controls are useful but are undermined by the legacy endpoints and payment logic described above.

## Recommended remediation order

1. Disable or replace `/stk-push` auto-success behavior immediately; invalidate any orders created by that path and audit downstream paid listings.
2. Fix payment/order authorization and make fulfillment idempotent and provider-verified.
3. Rotate all production secrets if this repository has ever been deployed with exposed values, and remove any legacy/admin setup keys from logs or client-facing code.
4. Fix 2FA brute force protection and session revocation/account-status checks.
5. Lock down file access and harden upload processing.
6. Remove the unauthenticated profile-save flow and enforce server-side roles plus a unique email index.
7. Eliminate unsafe HTML interpolation and restore restrictive security headers/CSP.
8. Upgrade and retest vulnerable dependencies, then add CI security gates.

## Limitations

This was a static repository audit plus local dependency/syntax checks. It did not include authenticated dynamic testing, production configuration review, cloud storage inspection, MongoDB authorization review, M-Pesa provider verification, or a full-history secret scan beyond the cloned repository's available history. A follow-up authenticated penetration test is recommended after the critical payment and authorization issues are fixed.
