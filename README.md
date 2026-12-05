# NearbyBike

**Find Nearby. Rent Easily.**

NearbyBike is a vehicle-sharing marketplace foundation: people can discover rides shared by nearby owners, while owners can make their idle vehicles available. Phase 1 establishes the independent React frontend and API, clean backend boundaries, authentication, user profiles, and landing-page UI. Vehicle listings, bookings, payments, and messaging workflows are intentionally deferred.

## Project structure

```text
frontend/                         # Independent Vite + React + TypeScript app
  public/
  src/
    app/                           # Redux store, providers, routes
    assets/
    components/ui/                 # Reusable UI primitives
    features/auth/                 # Auth API, state, and types
    features/listings/             # Local sample content for the landing page
    hooks/
    layouts/
    pages/                         # Landing, auth, recovery, verification, profile
    services/api/                  # Axios client and refresh handling
    types/
    utils/
backend/                          # Independent Node + Express + TypeScript API
  src/
    application/                   # DTOs, ports, use cases
    bootstrap/                     # Express setup and DI composition
    config/                        # Validated environment configuration
    domain/                        # Entities, repository contracts, errors
    infrastructure/                # MongoDB, repositories, external adapters
    presentation/http/             # Routes, controllers, middleware, errors
    main.ts                        # API process entry point
```

The backend follows Clean Architecture dependency direction: domain and application modules do not import Express or Mongoose. Controllers translate HTTP; use cases own authentication and profile workflows; infrastructure provides MongoDB, Argon2, JWT, Google identity verification, SMTP, and logging implementations. `tsyringe` wires implementations in the bootstrap composition root.

The frontend is feature-oriented and uses React, TypeScript, Vite, Tailwind CSS, a shadcn/ui-compatible component setup, Redux Toolkit, TanStack Query, React Router, Axios, React Hook Form, Zod, and Sonner toasts. Reusable UI components are in `frontend/src/components/ui`.

## Requirements

- Node.js 22 or later and npm
- MongoDB (local or hosted)
- SMTP credentials to send verification and password-reset emails in a deployed environment
- A Google OAuth web client to enable Google sign-in

## Run the applications

Install and run the backend in its own terminal:

```sh
cd backend
cp .env.example .env
# Set MONGODB_URI, a random JWT_ACCESS_SECRET (at least 32 characters),
# Keep EMAIL_MODE=console for local testing, or set EMAIL_MODE=smtp and configure
# SMTP settings for actual email delivery. Also configure GOOGLE_CLIENT_ID and APP_BASE_URL.
npm install
npm run dev
```

The API listens on `http://localhost:4000`; readiness is `GET /health`, and API routes are under `/api/v1`.

Install and run the frontend in another terminal:

```sh
cd frontend
cp .env.example .env
# Set VITE_API_BASE_URL and VITE_GOOGLE_CLIENT_ID in .env.
npm install
npm run dev
```

The Vite app listens on `http://localhost:5173` (Vite's standard development port). Configure the Google OAuth client with `http://localhost:5173` as an authorized JavaScript origin, and use its client ID for both frontend and backend configuration. If the frontend `.env` is not present, the landing page still opens; API actions will show a configuration error until `VITE_API_BASE_URL` is set.

Each application is independently installable and has its own `package.json`, lockfile, environment example, and validation scripts. Never commit `.env` files; only `.env.example` files belong in source control.

## Authentication and profile

The API supports email registration and login, Google ID-token sign-in, email verification, password reset, logout, access-token refresh, and profile retrieval/updates. Email registration requires verification before password login. In local development, `EMAIL_MODE=console` prints verification links in the backend terminal; use SMTP for actual email delivery. Passwords are hashed with Argon2id. Refresh tokens are opaque, stored as hashes, rotated on refresh, and sent only in an HTTP-only cookie; access tokens are short-lived and held in frontend memory. Google identity tokens are verified server-side against the configured client ID. Roles (`USER` and `ADMIN`) are assigned server-side; a USER account can be both a renter and a vehicle owner.

The profile keeps phone-verification and identity/KYC statuses explicit (`UNVERIFIED`/`PENDING`/`VERIFIED`/`REJECTED` and `NOT_SUBMITTED`/`PENDING`/`VERIFIED`/`REJECTED`). Submitting profile information does not mark it verified. Verification workflows for phone/KYC are not part of this phase.

## Checks

Run checks from each app directory:

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

Backend unit tests run without external services. End-to-end authentication checks require MongoDB, SMTP, and Google OAuth credentials for the corresponding flows. The landing-page vehicle cards currently use local sample data and do not implement a listing or booking API.
