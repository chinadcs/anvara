# Anvara Sponsorship Marketplace — Changes & Features

## Overview

This document summarizes all alterations and features implemented on top of the initial commit for the **Anvara Sponsorship Marketplace** monorepo (Next.js frontend + Express/Prisma backend).

---

## Backend (`apps/backend`)

### Security

- Added `helmet` for HTTP header hardening
- Added `express-rate-limit` for rate limiting on API routes
- Enabled **CSRF protection**
- Implemented **authentication middleware** to guard protected routes

### API Routes

New and enhanced REST endpoints under `src/routes/`:

| Route file      | Description                                                          |
| --------------- | -------------------------------------------------------------------- |
| `adSlots.ts`    | CRUD for ad slots; uses `AdSlotType` enum, auth-gated PUT/DELETE     |
| `campaigns.ts`  | CRUD for campaigns; uses `CampaignStatus` enum, auth-gated mutations |
| `publishers.ts` | Publisher listing and detail                                         |
| `sponsors.ts`   | Sponsor listing and detail                                           |
| `placements.ts` | Placement creation and status tracking                               |
| `quotes.ts`     | Quote request submission                                             |
| `newsletter.ts` | Newsletter subscription endpoint                                     |
| `health.ts`     | Health check route                                                   |
| `auth.ts`       | Role resolution endpoint (`/role`)                                   |

- Refactored ad slot and campaign routes to use **TypeScript enums** for slot types and campaign statuses
- Improved type safety in route handlers (`req.params`, utility functions)
- Added `console.error` logging for error observability

### Utilities & Helpers

- `src/utils/helpers.ts` — shared backend utility functions
- `src/middleware/` — authentication middleware extracted into its own module

### Testing

- Vitest configured (`vitest.config.ts`)
- Unit/integration tests for every route: `adSlots`, `campaigns`, `publishers`, `sponsors`, `placements`, `quotes`, `newsletter`, `health`, `auth`
- Integration test suite (`integration.test.ts`)
- Coverage reports generated under `coverage/`

---

## Frontend (`apps/frontend`)

### Authentication

- `getServerSession` used for server-side session resolution
- **Auth context** (`components/auth-context.tsx`) provides role-aware state to the component tree
- **NavAuth** component handles user role display and session management in the navigation bar

### UI/UX Overhaul

- Added **Tailwind CSS theme** with custom design tokens (`tailwind.config.ts`)
- Installed icon and animation libraries
- Redesigned pages:
  - **Home page** — new marketing-oriented layout
  - **Login page** — polished auth form
  - **Not Found (404)** — custom error page with illustration
  - **Navigation bar** — role-aware, uses `API_URL` constant, CSS module type definitions added

### Pages & Routes

#### Marketplace (`app/marketplace/`)

- Listing page with **ad slot grid**, **filters**, and **pagination**
- Detail page (`[id]/`) with:
  - Ad slot detail view
  - Booking panel
  - **Quote request modal** with toast feedback
  - Listing view tracker (analytics event on page load)
  - Reset button

#### Publisher Dashboard (`app/dashboard/publisher/`)

- Overview page with ad slot performance summary
- Components: `AdSlotCard`, `AdSlotForm`, `AdSlotList`, `CreateAdSlotButton`
- Server actions (`actions.ts`) for fetching and mutating ad slot data

#### Sponsor Dashboard (`app/dashboard/sponsor/`)

- Overview page with campaign performance summary
- Components: `CampaignCard`, `CampaignForm`, `CampaignList`, `CreateCampaignButton`
- Server actions (`actions.ts`) for fetching and mutating campaign data

#### Publisher Detail (`app/dashboard/[id]/`)

- Public-facing publisher profile with ad slot listings

### Server Actions & Data Fetching

- Centralized **server actions** replacing client-side fetches across dashboards and marketplace
- Server-side rendering (SSR) adopted for dashboard and marketplace pages
- `lib/` modules:
  - `analytics.ts` — analytics helper functions
  - `auth-helpers.ts` — session/role utilities
  - `types.ts` — shared TypeScript types
  - `utils.ts` — general frontend utilities
  - `data/` — static or seeded data helpers

### Analytics

- **Google Analytics / analytics provider** (`components/analytics-provider.tsx`) wraps the app layout
- User action tracking: campaign views, ad slot views, quote requests, listing views
- General metrics collection for publisher and sponsor dashboards
- Campaign metrics and ad slot metrics surfaced in dashboards

### Shared Components

| Component                | Description                                |
| ------------------------ | ------------------------------------------ |
| `nav.tsx`                | Role-aware navigation bar                  |
| `auth-context.tsx`       | React context for auth state and user role |
| `analytics-provider.tsx` | Analytics instrumentation wrapper          |
| `toast.tsx`              | Toast notification system                  |
| `newsletter-signup.tsx`  | Newsletter subscription form               |
| `pagination.tsx`         | Reusable pagination control                |
| `illustration.tsx`       | SVG illustration for error/empty states    |

### Testing

- Vitest configured with React Testing Library (`vitest.config.ts`, `vitest.setup.ts`)
- Tests written for every significant component and page:
  - Layout, home page, login
  - Nav, auth-context, toast, newsletter-signup, pagination
  - Marketplace page, filters, grid, pagination, detail, booking panel, quote modal, view tracker, reset button
  - Publisher dashboard: ad-slot-card, ad-slot-form, ad-slot-list, create-ad-slot-button, actions, page
  - Sponsor dashboard: campaign-card, campaign-form, campaign-list, create-campaign-button, actions, page
  - `lib/` modules: analytics, auth-helpers, types, utils
- Coverage reports generated under `coverage/`
