# Anvara Sponsorship Marketplace — Possible Future Improvements

## Backend

### Quote Requests — Persistence & Workflow

Currently the `/api/quotes/request` endpoint generates a quote ID, logs it to the console, and discards it. A real workflow would:

- Add a `QuoteRequest` model to the Prisma schema and persist every submission to the database
- Send an automated confirmation email to the requester and a notification email to the publisher
- Expose GET endpoints so publishers can review, accept, or decline incoming requests
- Integrate quote acceptance with placement creation (auto-create a `Placement` on acceptance)

### Newsletter — Real Subscriber List

The `/api/newsletter` endpoint validates the email and returns a success response without storing anything. Improvements:

- Persist subscribers in the database (new `NewsletterSubscriber` model)
- Integrate with an email service provider (e.g., Resend, SendGrid) to trigger a welcome email
- Add a double opt-in flow with a verification token
- Expose an unsubscribe endpoint and honour `List-Unsubscribe` headers

### Payment Integration

The `Payment` model and `PaymentStatus`/`PaymentType` enums exist in the schema but have no corresponding API routes. Next steps:

- Implement Stripe Checkout or Payment Intents for campaign funding
- Webhook handler (`/api/webhooks/stripe`) to update `PaymentStatus` on Stripe events
- Invoice generation and the `invoiceUrl` field already on the model
- Subscription tier upgrades for sponsors tied to `SubscriptionTier`

### Creative Management

The `Creative` model and its `isApproved` flag exist but there are no routes to create, review, or serve creatives. Needed:

- CRUD routes for creatives scoped to campaign ownership
- An admin or publisher approval flow that flips `isApproved`
- Asset storage integration (S3-compatible bucket) replacing the placeholder `assetUrl`

### Placement Lifecycle

Placement creation exists but status transitions are manual. Improvements:

- A scheduled job (cron or queue) to automatically activate placements on `startDate` and complete them on `endDate`
- Impression and click tracking endpoints (lightweight, write-heavy) that increment `impressions`/`clicks` on the `Placement` row
- A publisher route to approve or reject pending placements instead of auto-approval

### Input Validation Library

Validation logic is written by hand in each route (repeated `typeof` checks, array checks, date parsing). Replacing this with a schema validation library (e.g., Zod) would:

- Reduce boilerplate and eliminate inconsistencies between routes
- Automatically produce structured error messages
- Serve as a single source of truth that can be shared with the frontend

### Pagination & Filtering on API Routes

Currently listing endpoints return all rows. For production scale:

- Add `limit`/`offset` or cursor-based pagination to `/api/campaigns`, `/api/adSlots`, `/api/placements`, etc.
- Push filtering (by status, type, date range) to the database query layer instead of loading all rows

### Structured Logging

`console.error` is used for error logging. Replacing it with a structured logger (e.g., Pino) would provide:

- Log levels (`info`, `warn`, `error`, `debug`)
- JSON output for ingestion by log aggregators
- Request correlation IDs for tracing errors across the request lifecycle

### Environment-Based Secret Management

`BETTER_AUTH_SECRET` falls back to a hardcoded string (`'fallback-secret-for-dev'`). This should be removed so that startup fails loudly if the secret is missing, preventing accidental production deployments with a weak secret.

---

## Frontend

### Optimistic UI for Dashboard Actions

CRUD actions in both dashboards trigger a full page revalidation (`revalidatePath`), causing a loading flash. Using React's `useOptimistic` hook alongside server actions would let the UI update instantly while the server request is in flight, reverting only on failure.

### Quote Request — End-to-End Status Tracking

After submitting a quote, sponsors see no follow-up. The UI should:

- Show a "pending quotes" section in the sponsor dashboard listing submitted requests and their status
- Allow publishers to see incoming requests and accept/decline directly from their dashboard
- Send real-time or email notifications on status changes

### Real-Time Metrics

Dashboard metrics are fetched on page load and go stale immediately. Options to keep them live:

- Polling with `revalidatePath` / React `startTransition` on a short interval
- Server-Sent Events or WebSockets for a live impression/click counter
- A dedicated `/api/metrics` endpoint that aggregates data efficiently with Prisma aggregations

### Image & Asset Uploads

Publisher avatars, sponsor logos, and creative assets are stored as URL strings with no upload mechanism. Adding:

- A signed upload endpoint (backend) that issues short-lived upload URLs to an S3-compatible bucket
- A drag-and-drop file input component (frontend) that uploads directly to the bucket and saves the resulting URL

### Error Boundaries & Suspense Granularity

The marketplace page has one top-level `try/catch` that shows a full-page error if any data fetch fails. Splitting data fetches into independent `Suspense` boundaries would allow partial rendering — e.g., filters could load independently from the grid.

### Search Engine Optimisation

Marketplace listing and detail pages would benefit from:

- Dynamic `generateMetadata` on the `[id]` page to produce per-slot `<title>` and Open Graph tags
- A sitemap route (`/sitemap.xml`) listing all published ad slot pages
- Structured data (`application/ld+json`) for ad slot listings

### Accessibility

- Form components (`CampaignForm`, `AdSlotForm`) should associate `<label>` elements with inputs via `htmlFor`/`id` and expose field-level errors via `aria-describedby`
- Toast notifications should use an ARIA live region (`role="status"` or `aria-live="polite"`) so screen readers announce them
- Interactive cards in the marketplace grid should be keyboard-navigable with visible focus indicators

### Authentication — Registration Flow

Better Auth is configured but there is no sign-up page. A registration flow would need to:

- Collect the user's intended role (publisher or sponsor) at sign-up
- Create the corresponding `Publisher` or `Sponsor` record and link it via `userId` as part of the registration transaction
- Redirect to the appropriate dashboard on first login
