# NearbyBike backend — Phase 1

Node 22 / TypeScript / Express API with MongoDB persistence and Clean Architecture boundaries. Domain and application code use repository and service interfaces only; Express, Mongoose, JWT, Argon2, Google verification, SMTP, and Pino are adapters.

## Run locally

1. Copy `.env.example` to `.env`, set a random `JWT_ACCESS_SECRET` of at least 32 characters (for example, generate one with `openssl rand -base64 32`) and a MongoDB URI.
2. For local development, keep `NODE_ENV=development` and set `EMAIL_MODE=console`. Verification and password-reset links are printed to the backend terminal so you can open them manually. Console mode is rejected outside development. For real email delivery, set `EMAIL_MODE=smtp` and provide SMTP credentials. `EMAIL_MODE=disabled` blocks registration and makes recovery/resend requests no-ops with generic responses to prevent account enumeration; it never prints tokens or silently bypasses verification.
3. Configure `GOOGLE_CLIENT_ID` to enable Google sign-in.
4. Run `npm install`, `npm run dev`. The API listens on `PORT`; health/readiness is at `/health`.

`CLIENT_ORIGINS` is a comma-separated allowlist. For local development, the example allows both `localhost` and `127.0.0.1` on port 5173.

The API is rooted at `/api/v1`. Refresh tokens are opaque, stored only as SHA-256 hashes, rotated on refresh, and delivered only through the HTTP-only refresh cookie. Access tokens are short-lived JWTs returned in the auth response; clients should keep them in memory. Role is assigned server-side; profile updates cannot set it. USER accounts can support both renter and owner use cases.

## Validation

`npm run build`, `npm run typecheck`, `npm run lint`, and `npm test` run the backend checks. Unit tests do not require external services. End-to-end/integration testing requires MongoDB, a Google OAuth client ID for Google auth, and an SMTP provider for email workflows.
