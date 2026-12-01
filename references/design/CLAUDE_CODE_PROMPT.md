# CLAUDE CODE PROMPT — Incodet Ultimate Storefront (multi-tenant commerce SaaS)

> One combined brief. **Part A** is the SaaS platform (marketing site, signup, billing, provisioning, Super Admin, tenant shell). **Part B** is the tenant store product (storefront + store admin + POS) that every tenant receives — it is the existing Bazooka Bagz prototype spec, now white-labelled. Open \`Bazooka Bagz.dc.html\` in this folder to see the visual system and every store screen working.

## A0. Role & ground rules

Act as principal SaaS product designer, UI/UX architect and senior Next.js engineer.

- **Inspect first, then build.** Read the existing repo (package.json, \`app/\`, components, Tailwind config, CSS variables, fonts, icons, Supabase clients, routes) and run it. Post a short audit **in your reply** (existing screens/routes, reusable components, route conflicts, what must stay unchanged). Do not create documentation files instead of code, and do not stop if CLAUDE.md / PRODUCT.md etc. are missing.
- **If the repo is empty**, scaffold it from Part B §0 and build the store product first (Part B phases 1–3) so the SaaS previews can reuse real components.
- **Preserve the design system** from the prototype: Archivo variable font (\`wdth 62–125\`), the token set in Part B §7, pill CTAs, 12–14px input radii, 18–24px card radii, Iconly icons, the motion rules in B §6.1, 10 themes × light/dark. The marketing site may use editorial layouts but must look like the same family.
- **Brand:** platform name **Incodet Ultimate Storefront** (short form "Incodet"). Store it in platform settings and render it from there — never hard-code it. Tenant stores have their own names; "Bazooka Bagz" is only the demo tenant.
- Stack: Next.js 15 App Router, TypeScript strict, Tailwind v4 (CSS variables), Supabase, ImageKit, Zod, TanStack Table, Vitest, Playwright.
- No secrets in client code: Supabase Management tokens, DB passwords, service-role keys, Stripe/SSLCommerz secrets live only in server code and the encrypted vault.
- Every interactive screen is functional (tabs, filters, toggles, validation, drawers). Where a backend does not exist yet, use a **typed data adapter** with a visible "Demo data" label. Never fake a production change or an entitlement unlock.
- Every screen ships loading, empty, success, error and permission-denied states, keyboard support, visible focus, reduced-motion, and works 360 → 1920px.

## A1. Architecture

### Two kinds of database
1. **Control plane** — one Supabase project owned by the platform. Holds: platform settings, plans, add-ons, subscriptions, invoices, tenant orders, tenants, Supabase connections, provisioning jobs, migration runs, domains, support tickets, CMS content, platform staff, audit log.
2. **Tenant data plane** — **one dedicated Supabase project per tenant**. Holds the entire store schema from Part B §8. Tenants never share a database.

### Provisioning (both modes supported)
- **Auto-create:** Super Admin saves a **Supabase Management API token** (per Supabase organisation) in *Supabase connections*. The provisioner calls the Management API to create a project in the chosen org/region, waits for \`ACTIVE_HEALTHY\`, then continues.
- **Assign existing project (pool):** Super Admin selects a project from the org list fetched with the token **and pastes that project's database password**. The provisioner verifies the connection before assignment.
- Steps (each persisted as a \`provisioning_steps\` row with status, timings, log, retry):
  1. Order received → 2. Payment verified (or manual approval) → 3. Tenant approved → 4. Project created/assigned → 5. **Push full schema** (all migrations in \`supabase/tenant-migrations/\`, run over the DB connection string with the stored password) → 6. Configure Auth (site URL, redirect URLs, SMTP from platform settings) → 7. Create Storage buckets → 8. Seed defaults (roles & permissions, theme, settings, sample category) → 9. Write **entitlements** for the plan → 10. Security checks (RLS enabled on every table, no public service keys) → 11. Send owner invitation → 12. Ready.
- After provisioning, the control plane stores for that tenant: project ref, URL, anon key, service-role key and DB password — all encrypted (pgsodium / Vault). The UI only ever shows "Stored · ends in ••••7HmC" with **Replace** and **Re-verify**.
- Provisioning runs as a server job (Route Handler + queue table + worker / Edge Function), never in the browser. Steps are idempotent so **Retry from failed step** is safe.

### Schema & plans
- **Full schema is always pushed.** Plans don't change tables; they change **entitlements** (\`tenant_entitlements\`: feature flags + numeric limits). Upgrading flips entitlements; no migration needed.
- Entitlements are enforced in three places: tenant admin navigation (locked state), server actions (reject with \`PLAN_LIMIT\`/\`FEATURE_LOCKED\`), and DB (limit triggers, e.g. product count).
- **Migrations rollout:** new tenant migrations run **automatically on every tenant**, in batches. If a migration fails on any tenant, **stop the rollout**, mark that tenant \`migration_failed\`, keep the rest on the previous version, and alert the Super Admin (notification + email). Super Admin screen shows per-tenant version, failed step log, **Retry** and **Resume rollout**.

### Domains
Every tenant gets \`{slug}.incodet.app\` (base domain configurable). Custom domains: tenant adds domain → shown DNS records (CNAME/TXT) → verification job → SSL status (Pending / Verifying / Active / Failed). Next.js middleware resolves host → tenant → that tenant's Supabase URL/anon key (cached), so one deployment serves all storefronts.

### Billing
Subscription payments for the platform (separate from each store's own checkout):
- **Stripe Billing** (cards; subscriptions, proration, customer portal, webhooks)
- **SSLCommerz** (BD cards/MFS; recurring as renewal invoices with pay links)
- **bKash / Nagad manual** (customer enters TrxID + sender number → Super Admin verifies)
- **Manual approval** (invoice / bank transfer → Super Admin approves)
**14-day free trial, no card.** At trial end: choose a plan or the workspace becomes read-only (storefront shows a "temporarily closed" page after a 7-day grace). Past-due: banner, then read-only after grace. Cancellation keeps data 30 days.

### AI assistant
Provider-agnostic \`AiProvider\` interface (chat, completion, embeddings) with adapters for Anthropic, OpenAI and Google; the tenant owner picks a provider and pastes their key in Integrations (encrypted, write-only), or uses platform credits if their plan includes them. Usage metered against \`ai_requests\` limits.

### Media
ImageKit for images **and tutorial videos** (upload, adaptive streaming URL, poster thumbnail via transformation). Tenants can switch media provider (Part B provider registry).

## A2. Public marketing website (Incodet)

Header: **Product** (mega menu: Platform overview, All features, Multi-tenant platform, Storefront builder, Products, Smart product scanner, Inventory, Warehouses, Orders, B2B & wholesale, Automation, Integrations, AI assistant, Analytics, Staff & permissions, Security) · **Solutions** (Fashion, Electronics, Cosmetics, Grocery, Furniture, Wholesale & distribution, Multi-branch retail, B2B suppliers) · **Pricing** · **Integrations** · **Resources** (Customer stories, Templates, Blog, Guides, Video tutorials, Webinars, Help centre, Changelog) · **Company** (About, Team, Contact, Book a demo) · Sign in · **Start free trial**. Mobile: full-screen sheet with accordion groups. Use the store header's glass style.

Routes: \`/ /product /features /features/[slug] /solutions /solutions/[slug] /pricing /integrations /integrations/[slug] /templates /templates/[slug] /showcase /resources /blog /blog/[slug] /guides /tutorials /tutorials/[slug] /webinars /help /help/[slug] /contact /about /team /demo /faq /security /changelog /login /signup /checkout /checkout/success /checkout/failed /invite/accept\` (marketing lives in \`app/(marketing)\`; tenant storefronts are served by host-based middleware so routes don't conflict).

All marketing copy, features, solutions, plans, testimonials, team, tutorials, FAQs, templates, integrations and legal pages come from the **control-plane CMS** (A5.8). Seed with clearly labelled demo content. Do not invent real customers, ratings, prices or results.

### Homepage (priority)
1. **Hero** — reuse the store hero's composition (giant background word "INCODET", two-line uppercase headline, pill CTAs, arch card, round badge) but replace the cutout with a **live dashboard preview** (real tenant-admin Overview component on demo data, desktop frame + overlapping phone frame of the storefront). CTAs: *Start free trial* (14 days, no card) and *Watch product tour* (ImageKit video in a lightbox).
2. **Interactive product tour** — tabs Dashboard, Products, Inventory, Orders, B2B, Analytics, Automation, Integrations, AI, Staff. Selecting a tab swaps a framed preview rendered from the **real Part B components** with a "Demo data" pill, plus a 3-bullet explanation and "Learn more" link. Keyboard arrow navigation; auto-advance paused on hover/focus; reduced-motion = no auto-advance.
3. **What you get** — Super Admin vs Tenant dashboard explained side by side.
4. **Benefits** grid (icon, title, one line, link).
5. **How it works** — 10 steps: choose plan → register business → pay or start trial → workspace prepared → owner invite → set password → customise store → add products → invite staff → sell. Animated progress line on scroll.
6. **Solutions** strip → industry pages.
7. **Security** — dedicated database per business, encrypted credentials, RLS, audit logs, hashed IPs. Accurate claims only.
8. **Pricing preview** — 3 plan cards from plan data + link to full comparison.
9. **Customer stories** — reusable card layout; empty state "Stories coming soon" if CMS has none.
10. **Tutorials & support** row.
11. **FAQ** (subscriptions, trial, provisioning time, data separation, invitations, upgrades, support, cancellation).
12. **Final CTA** band.

### Feature & solution pages (one template each)
Feature: hero, problem, explanation, framed preview, capabilities, example workflow, related features, plan availability (from plans), FAQ, CTA. Solution: challenges, relevant modules, workflow, previews, recommended plan (if configured), CTA. Industry specifics live in CMS data, not in components.

### Pricing
Monthly/annual toggle (annual discount from plan data), plan cards (Free / Starter / Professional / Business / Enterprise — names, prices, currency all from DB; Enterprise = "Contact sales"), trial note, add-ons, **comparison table** (products, orders/mo, staff, warehouses, storage, custom domains, B2B, advanced inventory, automation, integrations, AI requests, analytics, white-label, POS registers, support level). Mobile: sticky plan selector with one column at a time. FAQ.

## A3. Signup → checkout → provisioning (priority)
- **Signup**: owner name, email, business name, workspace slug (live availability check + preview \`slug.incodet.app\`), country (sets default currency/timezone), password (strength meter, ≥10 chars) or continue with Google, accept terms. Option: *Start 14-day trial* (skips payment) or *Choose a plan*.
- **Checkout**: plan, billing cycle, add-ons, subtotal, discount code, tax (if configured), amount due today, renewal date & amount, cancellation note; payment method tabs Stripe / SSLCommerz / bKash / Nagad / Bank transfer. Manual methods show wallet number, instructions, TrxID + sender fields.
- **Status screens**: Pending payment · Payment successful · Payment failed (retry / change method) · Awaiting manual approval · Provisioning · Provisioning failed (support link, "we've been alerted") · Workspace ready · Invitation sent.
- **Provisioning progress** page: the 12 steps from A1 as a vertical stepper with live status via Supabase Realtime, elapsed time, current step detail; safe to close ("we'll email you").
- **Invitation**: email link → \`/invite/accept?token\` → verify token (expiry, single use) → set password → complete profile (name, phone, avatar via blob-avatar default) → *Account activated* → redirect to the tenant admin onboarding checklist. **Never** email or display a plaintext password.

## A4. Tenant dashboard (priority)
The tenant admin **is** Part B's admin, running against the tenant's own Supabase project, plus:
- Tenant branding in the shell (logo/name from store settings).
- **Onboarding checklist** card on Overview (add logo, set theme, add first product, set shipping, connect payment, invite staff, connect domain) with progress.
- **Plan-aware navigation**: locked items show a lock icon; opening one shows a locked page — what the feature does, a preview screenshot, which plan/add-on includes it, **Compare plans** and **Upgrade** (opens the upgrade sheet). Limit-based locks show usage meters ("47 of 50 products"); hitting a limit shows an inline upgrade prompt, not an error.
- **Subscription** page: current plan, trial days left / renewal date, usage meters, invoices, payment method, change plan (proration preview), add-ons, cancel (reason + confirmation, shows data-retention date).
- **Domains** page (A1 Domains).
- **Help & support** entry in the shell (A5.7).

## A5. Super Admin (control plane, \`/platform\`)
Same shell components as the tenant admin, with a distinct nav colour (ink sidebar) so staff always know which context they're in.
1. **Overview** — tenants (total/active/trial/past-due), new applications, pending orders, provisioning jobs & failures, migration rollout status, subscriptions, MRR (only from real data), project health summary, recent activity.
2. **Orders** — table + drawer (business, owner, plan, payment method & status, TrxID, approval) with Approve / Reject (reason) → triggers provisioning.
3. **Tenant onboarding wizard** — customer → plan → Supabase connection/org → new project (region) **or** existing project (pick + DB password) → provisioning progress → owner invitation → review.
4. **Supabase connections** — list (org name, token status, projects count, last verified), Add (paste Management API token → verify → lists orgs), org → project list with status/region/assigned tenant, project health, credential status (redacted), re-verify / replace token.
5. **Tenants** — table + profile: plan, subscription, project ref & health, schema version, domains, owner & staff count, usage vs limits, entitlements (override toggles with reason, audited), support history, audit trail; actions: suspend, resume, re-send invite, impersonate (read-only, audited).
6. **Migrations** — versions, rollout progress per batch, failed tenant with log, Retry / Resume / Pause.
7. **Plans** — name, prices per cycle & currency, trial days, features (flags), limits, add-ons, visibility, sort; preview of the public pricing card.
8. **Website CMS** — homepage sections, features, solutions, pricing copy, testimonials, stories, team, tutorials, blog, FAQs, integrations, templates, legal, changelog; Draft/Published, preview.
9. **Support** — ticket inbox with tenant context, assignee, priority, status, internal notes, reply, escalate, resolve; canned replies.
10. **Platform staff & roles**, **Audit log**, **Settings** (platform name, logo, base domain, email/SMS providers for platform mail, billing providers).

## A6. Help, support & tutorials (priority)
- **Help centre** (\`/help\` public + in-app): search across guides, categories, article template = Part B Documentation article structure.
- **Tickets** (tenant side): submit (subject, category, priority, description, attachments via ImageKit with previews), history, conversation thread, status chips (Open / Waiting on you / Resolved). Only show response-time promises or live chat if configured in platform settings.
- **Video tutorials** (\`/tutorials\`): categories Getting started, Store setup, Products, Barcode scanning, Inventory, Warehouses, Orders, B2B, Branding, Integrations, Reports, Automation, AI, Staff, Subscription. Cards: ImageKit poster, title, description, duration (from ImageKit metadata), category, Watch (player modal with chapters if provided). Filter + search; empty state when a category has no videos. No fake video URLs — unpublished tutorials show "Coming soon".

## A7. Control-plane data model (abbreviated)
\`platform_settings\`, \`plans\`, \`plan_features\`, \`plan_limits\`, \`addons\`, \`tenant_orders\`, \`tenants\` (slug, name, status, plan_id, trial_ends_at, project_ref, schema_version), \`tenant_secrets\` (vault refs), \`tenant_entitlements\`, \`subscriptions\`, \`platform_invoices\`, \`payments\`, \`supabase_connections\` (org_id, token vault ref, status), \`supabase_projects\`, \`provisioning_jobs\`, \`provisioning_steps\`, \`migration_versions\`, \`migration_runs\`, \`domains\`, \`invitations\` (hashed token, expires_at, used_at), \`support_tickets\`, \`ticket_messages\`, \`ticket_attachments\`, \`cms_entries\` (type, slug, data jsonb, status), \`tutorials\`, \`platform_staff\`, \`platform_roles\`, \`audit_log\`. RLS everywhere; platform staff via \`has_platform_permission()\`.

## A8. Build order
1. Audit (in reply). 2. Shared design system package (tokens, themes, Icon, Button, Input, DataTable, Drawer, SettingsForm, Toast, Tabs) extracted from Part B. 3. Control-plane schema + auth + platform settings. 4. Marketing layout + **homepage** + product tour. 5. **Pricing**. 6. **Signup → checkout → status → provisioning progress → invitation**. 7. Provisioner (auto-create + pool) + migrations rollout. 8. **Tenant shell: entitlements, locked states, subscription, domains, onboarding checklist** (on top of Part B). 9. **Help centre, tickets, tutorials**. 10. Feature/solution templates, integrations, templates, about/team, blog, changelog. 11. Super Admin screens. 12. Responsive + a11y QA (360/768/1280/1920), Lighthouse ≥ 90 mobile on marketing pages.
After every step: typecheck, lint, tests, check existing screens still work, check console.

## A9. Acceptance
Public site (home, product, features, solutions, pricing, integrations, templates, showcase, about, team, tutorials, help, demo), signup, checkout, purchase states, provisioning progress, invitation & password setup, login, Super Admin (overview, orders, onboarding wizard, Supabase connections, tenants, migrations, plans, CMS, support), tenant dashboard with plan-locked features, upgrade flow, subscription page, domains, staff & permissions, tickets, all responsive and in the existing visual language.

## A10. Platform prototype — screen map (`Incodet Platform.dc.html`)
Open it in a browser next to `Bazooka Bagz.dc.html`, `support.js`, `iconly.js`, `image-slot.js` and `incodet-logo.png`. Jump with `?p=`:
| `?p=` | Screen | Build as |
|---|---|---|
| home | Marketing homepage (hero with live dashboard + phone preview, 10-tab product tour, features, benefits, how it works, solutions, security, pricing preview, stories, help row, FAQ, CTA) | `app/(marketing)/page.tsx` |
| pricing | Plans, monthly/annual, add-ons, comparison (one plan at a time on mobile), FAQ | `/pricing` |
| detail | Feature / solution template (14 features, 8 solutions in `static FEAT` / `static SOL`) | `/features/[slug]`, `/solutions/[slug]` |
| signup | Owner, email, business, slug availability, country → currency/timezone, password strength, terms; Trial or Pay | `/signup` |
| checkout | Plan, cycle, add-ons, coupon (LAUNCH20 demo), VAT, Stripe / SSLCommerz / bKash / Nagad (TrxID + sender) / bank | `/checkout` |
| status | 8 purchase states + 12-step provisioning stepper (Realtime), failure + retry, invitation email | `/checkout/success`, `/onboarding/[jobId]` |
| invite | Accept → password → profile → activated | `/invite/accept` |
| tenant | Workspace shell around the **real store admin** (Part B), plan features with locks, upgrade sheet, subscription, cancel, domains + DNS, onboarding checklist | tenant admin layout |
| help | Guides search/categories/article, tickets list, new ticket with attachments, thread, resolve/reopen | `/help`, `/admin/support` |
| tutorials | 15 categories, search, ImageKit poster + player modal, Coming soon | `/tutorials` |
| platform | **Super Admin**: overview, orders approve/reject, onboarding wizard (new vs existing project + DB password), tenants (view-as read-only, suspend), Supabase connections (token sbp_…, redacted), migrations (paused rollout, retry, resume), plans editor (drives pricing), CMS, support inbox, audit log | `/platform/*` |
| demo | Book a demo / contact sales | `/demo` |

Layout rules confirmed in QA: pill buttons never wrap (`white-space:nowrap`), tab strips scroll horizontally with `justify-content:safe flex-end`, sidebars are sticky only ≥1080px and become a horizontal chip row below, drawers are full-width on mobile, every grid uses `repeat(auto-fit,minmax(min(Npx,100%),1fr))`.
Logo: `incodet-logo.png` (transparent, 512²). On dark surfaces place it on a white 12px-radius tile.

---

# PART B — Tenant store product (white-label)


> **Paste this whole file into Claude Code as the build brief.** It is self-contained. The bundled `.dc.html` files are the interactive reference; open `Bazooka Bagz.dc.html` in a browser (with `support.js`, `iconly.js`, `image-slot.js`, `ProductCard.dc.html` beside it) to click through every screen.

---

## 0. Prompt for Claude Code

You are building a production, **white-label e-commerce platform** from an HTML prototype. The prototype brand is "Bazooka Bagz" (Dhaka, Bangladesh — waxed-canvas bags), but **nothing brand-specific may be hard-coded**: store name, logo, favicon, colours, theme, currency, locale, timezone, contact details, footer, legal pages and every integration credential are owner-editable from the admin and stored in the database.

**Stack (required)**
- Next.js 15 (App Router, React Server Components, Server Actions, Route Handlers), TypeScript strict
- Supabase: Postgres, Auth, Row Level Security, Storage (fallback), Realtime (admin notifications), Edge Functions / pg_cron for scheduled jobs
- Tailwind CSS v4 with CSS variables for theming (no hard-coded colours in components)
- ImageKit as the default media provider (upload, transformations, responsive `srcset`)
- Zod for validation, react-hook-form on complex forms, TanStack Table for admin tables, `next-intl` (or equivalent) for locale/number/currency formatting
- Vitest + Playwright; ESLint + Prettier

**Provider architecture (required).** Every external service sits behind an interface with an adapter registry, selected and configured per store in admin (credentials encrypted at rest, write-only, shown redacted):
| Capability | Interface | Adapters to ship | Others must be pluggable |
|---|---|---|---|
| Media | `MediaProvider` (upload, delete, url(transform)) | **ImageKit** (default), Supabase Storage | Cloudinary, S3 |
| Email | `EmailProvider` | SMTP, Resend | Postmark, SES |
| SMS | `SmsProvider` | SSL Wireless / BulkSMSBD, Twilio | — |
| Payments | `PaymentProvider` (createSession, verifyWebhook, refund) | Stripe Checkout, SSLCommerz, Manual (bKash/Nagad/bank), Cash on delivery | bKash PGW API |
| Courier | `CourierProvider` (createShipment, track) | Manual tracking number, Steadfast, Pathao | RedX |
| Tracking | `TrackingDestination` (send, test) | GA4 Measurement Protocol, Meta CAPI, TikTok Events API, Custom webhook (HMAC) | Google Ads |

Each integration card in admin shows **Configured** (credentials saved) vs **Connected** (last test passed), which source is active (env vs DB; env wins), and a **Test connection** button.

**Non-negotiables**
1. Fully responsive from 360px to 1920px. The storefront is mobile-first. The admin collapses its sidebar to icons at <1200px and to a drawer at <960px; tables scroll horizontally inside their card, never the page. Tap targets ≥ 44px.
2. Theming: 10 themes × light/dark, applied server-side through `<html data-site-theme="…" data-theme="light|dark">` (no flash). Owner colour overrides are layered on top as CSS variables.
3. Money is stored as **integer minor units** plus an ISO currency code. Orders lock the currency they were placed in. No FX conversion.
4. Every admin mutation is a Server Action that checks a `resource.action` permission server-side, then writes an `audit_log` row.
5. RLS on every table. Shoppers see only their own orders/addresses/points; staff access goes through `has_permission(auth.uid(), 'orders.update')`.
6. Respect `prefers-reduced-motion`. Visible focus ring (2px, theme `--mustard`) on every interactive element. WCAG AA contrast in every theme (the "High Contrast" theme must pass AAA for text).
7. Tracking never slows shoppers: event writes are fire-and-forget with a configurable timeout (default 250 ms), dispatched by a background job; visitor IPs stored only as a salted SHA-256 hash.

Build in the phases in §9. After each phase, run type-check, lint, unit and e2e tests, and seed data so the screen is demoable.

---

## 1. About the design files
The files in this bundle are **design references created in HTML** — an interactive prototype showing intended look, copy and behaviour. They are **not** production code. Recreate them in Next.js/Tailwind using the patterns above. State, seed data and business rules in the prototype's logic class (`class Component` inside `Bazooka Bagz.dc.html`) are a reliable spec for validation rules, statuses and edge cases — read it.

## 2. Fidelity
**High-fidelity.** Colours, type, spacing, radii, copy and interactions are final. Match them, but express them as Tailwind utilities on top of the theme tokens in §7.

---

## 3. Information architecture

### Storefront routes
| Route | Screen |
|---|---|
| `/` | Home (sections are owner-ordered & toggleable, see §4.1) |
| `/shop`, `/category/[...slug]` | Catalogue (nested categories) |
| `/products/[slug]` | Product detail |
| `/deals` | All live offers + flash deals + sale items |
| `/cart` (drawer on all pages + full page) | Bag |
| `/checkout`, `/checkout/confirmation/[id]` | Checkout, confirmation |
| `/wishlist` | Saved items (local for guests, DB for users, merged on sign-in) |
| `/blog`, `/blog/[slug]`, `/about` | Content |
| `/help/[faq|shipping|returns|contact|privacy|terms|custom-slug]` | Help centre (custom pages from admin) |
| `/track` | Track an order by ID + phone |
| `/account` (orders, order detail, addresses, wishlist, rewards & gift cards, profile & security, notifications) | Customer account |
| `/sign-in`, `/sign-up`, `/reset` | Auth (email + password, magic link, phone OTP optional) |

### Admin (`/admin`) — sidebar groups
- **Store:** Overview
- **Catalog:** Products, Categories, Inventory, Bundles, Reviews, Merchandising
- **Sales & customers:** Orders, Abandoned carts, Customers, Customer insights, Loyalty & rewards, Messages
- **Marketing:** Campaigns & coupons, Sales & promotions, Automation, Newsletter, Gift cards, Free gifts & BOGO, Flash deals, Storefront blocks (topbar, banners, promo sections, testimonials, videos, trusted-by), Blog
- **Analytics & tracking:** Overview, Event stream, Conversion funnel, Attribution, Destinations, Event definitions, Data quality, Consent & privacy, Tracking settings, Pixels, Audit log
- **Point of sale:** Terminal, Held carts, POS orders, Register, POS reports, POS settings
- **Operations:** Tax & shipping, Payments, Invoices & documents
- **Settings:** Site settings, Homepage, Integrations, Footer, Legal & content, Documentation, Staff & roles, Admins, Your profile, Activity log

Admin shell: sticky top bar with global search (orders by ID/name/phone, customers, products, admin pages; Enter opens first hit; on <960px a search icon opens a full-width overlay), notifications popover (live, derived — see §5.10), account menu (profile, activity log, docs, view storefront, sign out), "Store" link.

---

## 4. Screens — storefront

### 4.1 Home
Order (default, owner can reorder/toggle every block in **Settings › Homepage**): announcement bar → header → **Hero** → Shop by category → Especially for you (offers rail) → Best sellers → Flash deals → Promotional banner → Trending → New arrivals → Deals & offers → Top rated → Recently viewed → Shop by collection → Brand editorial → All products → Trust badges → Featured videos → Testimonials → Trusted by → Newsletter → Footer.

- **Hero** (keep exactly this alignment): full-width section `max-width:1440px`, `min-height:max(760px,min(880px,100vh-40px))`. Giant background word (owner text, default "BAZOOKA") in Archivo 800 at `font-stretch:62%`, uppercase, white→transparent vertical gradient clipped to text, behind everything. Left column: H1 two lines, uppercase, Archivo 800 `font-stretch:125%`, `clamp(44px,4.9vw,78px)`, line-height .98, tracking −0.035em; 17px description (max 420px); two pill CTAs (52px tall; primary ink-filled, secondary card with border). Bottom-left brown card (#8B4A32 bg, mustard text, 24px/800 uppercase): "Made in Dhaka. Carried everywhere." Centre: cutout image (transparent PNG) bottom-aligned, height 90%. Round 116px "Shop now" badge (brown, 3px dashed mustard border, 6px brown outline, rotated −16°, hover → −4° & scale 1.04). Right column: stats (4.8/5 from 2,300 reviews; 30 days free returns) and a 290×300 green arch card (top radius 145px) with a small cutout and "Waxed canvas. Brass hardware." Owner can flip the layout to mirror (text right). Headline animates in (`rise` 28px, .6s). On mobile: stacks text → image → stats; background word shrinks.
- **Offers rail** — horizontal snap-scroll cards (300px): type pill (First order / Coupon / Flash / BOGO / Buy X get Y / Bundle), title, sub-line, CTA (Copy code → writes code to clipboard and pre-fills bag coupon; Grab deal; Shop now; Add bundle).
- **Flash deals** — card per deal: image, save badge, name, price/was, **live HH:MM:SS countdown** (ink tiles), stock-left bar, Grab deal. Countdown is display-only; price only drops if a linked promotion is active.
- **Product rails** (Best sellers, Trending = reviews/age, Deals = compare-at or promo, Top rated = rating with ≥40 reviews, New arrivals, Recently viewed from local history). Best sellers/New arrivals honour **Merchandising**: pinned products first in pinned order, then rules (best sellers first, newest, in-stock first, bury out-of-stock).
- **Shop by collection** — one row per active top-level category with 4 product tiles.
- **Trust badges**, **Featured videos** (16:9 thumbnails, glass play button, opens embed), **Trusted by** logos — all from admin blocks.
- Sections below the fold must lazy-render (intersection observer) — the prototype froze when all rendered at once.

### 4.2 Product card (shared)
4:5 image on card bg, 22px radius, 1px line border; badge (Sale/New/Low stock) top-left; wishlist heart top-right (pop animation); category label 12px ink2; name 16px/600 `font-stretch:112%`; price 15px/700 + struck compare-at; rating stars; circular 44px add button. Products with >1 colour or an option set show **"Choose options"** which opens a modal chooser (image, colour swatches, option pills with sold-out strike-through, qty stepper, Add to bag, "See full details").

### 4.3 Catalogue
Title + sub-copy; sort (Newest, Price ↑, Price ↓); filter row: sub-category chips (when the category has children), **colour swatches**, **option filter** (Size / Capacity / Phone model), **Material**, Price (Any / <2,000 / 2,000–5,000 / >5,000), Department (All/Women/Men/Unisex/Accessories), In-stock toggle, Clear filters. Which attribute filters show is configured per category in admin, and a row only appears when products differ on it. Parent category lists its children's products. 12 per page with pagination; out-of-stock buried when the rule is on.

### 4.4 Product detail
Gallery: 1:1 main image with **hover zoom (scale 1.8 following cursor)**, 4 thumbnails (front/side/inside/on body), **full-screen lightbox** with prev/next and "x of 4". Info: category, name, rating + count, price (+ "Includes VAT" / "+ VAT at checkout"), colour swatches, option pills, qty, **Add to bag** (idle → adding spinner → "Added" check), **Buy now** (adds and goes to checkout), wishlist, share. Back-in-stock / price-drop **alert** (email for guests). Accordions: description, materials & care, delivery & returns. Reviews: summary bars, list, **Write a review** (1–5 stars with hover labels Poor→Excellent, headline 80 chars, body 20–600 chars with counter, name for guests, guests max 3/hour, "Verified purchase" if they bought it; goes to moderation queue).

### 4.5 Bag & checkout
Bag lines show promo badge and struck original. Summary computes in this order (implement as one pure `priceBag()` used by bag, checkout, POS and server):
1. Subtotal at list price → 2. automatic **promotions** (best single promo per line; customer-group tier price counts as a promo) → 3. **BOGO / 2nd-item %** and **bundle** prices → 4. **coupon** (min spend, % / fixed / free shipping, start/end, total & per-customer limits, first-order-only) → 5. **shipping** (selected method; Standard uses fee + free-over threshold; named methods always charge their own price; collection = no address) → 6. **tax** (included or added, name e.g. VAT, rate %) → 7. **gift card** (partial allowed, remainder stays on card) → 8. **loyalty points** (min to redeem, 100 pts = configurable value) → total. Free gifts appear as ৳0 lines. Progress bar to free delivery.
Checkout: details (name, phone `01XXXXXXXXX`, email, address, city, 4-digit postal — address fields hidden for pickup), delivery method radios, payment radios (only active methods, in admin order), manual wallets require **TrxID (8–12 A–Z0–9)** and **sender number**, gift-card box, points toggle, place order. If gift card + points cover everything, no payment needed. Inline errors, focus first error. Confirmation page with order number, timeline and tracking link.

### 4.6 Account
Header greeting with **avatar** (blob avatar default — see §6.4). Tabs: Orders (list + detail with timeline), Addresses (CRUD, default), Wishlist, **Rewards & gift cards** (points balance, worth, tier Bronze/Silver/Gold with progress, earn/redeem explanation, history ledger, gift-card wallet cards, add card by code — lookups rate-limited 5 / 10 min), **Profile & security** (profile picture: Blob/Photo toggle, 21 shapes, 10 colours, 12 faces, Shuffle, Reset; name, email, phone; change password; sign out), Notifications preferences.

---

## 5. Screens — admin (behaviour spec)
All list screens share one **DataTable**: title + description, primary action(s), sub-tabs with counts, search, sortable columns, sticky header, row actions, empty state, horizontal scroll inside card on small screens. All settings screens share a **SettingsForm**: cards of fields (text, number with unit, textarea, select, segmented, toggle, date, colour swatches, image drop, write-only secret with "Replace", copyable URL, code preview, note), a sticky dark **"You have unsaved changes — Discard / Save changes"** bar, field-level validation. Detail views open in a right **drawer** (540px, full-width on mobile).

5.1 **Overview** — greeting with pending count, quick actions (Add product, Orders to confirm, New coupon, Receive stock, Open POS), KPI cards, revenue chart, top products, low stock, customer activity (live), live offers, staff activity.
5.2 **Products** — table + full editor (name, slug, description, category, tags, status Active/Draft/Hidden, price, compare-at with discount %, **VIP & Wholesale tier prices** (must be < price), **barcode EAN-13**, variants (colour × option) with SKU/stock each, images (ImageKit, drag order), SEO title/description with Google preview).
5.3 **Categories** — nested (parent select, one level), nav label (≤14 chars) with live pill preview, description (≥20 chars to publish), cover image, filter attributes chips (Colour, Size, Capacity, Material, Compartments, Device, Strap), status Draft/Active/Hidden, product list. Hidden removes it from all storefront nav.
5.4 **Inventory** — KPI (on hand, low, out), stock table (on hand / reserved / available), **Adjust** (± qty, reason Count correction/Damaged/Lost/Returned, note), **Receive delivery** (qty + PO ref), **Movements** ledger (immutable; sales/refunds/POS write here too).
5.5 **Bundles** — two+ products and a bundle price below their sum; applies automatically in bag.
5.6 **Orders** — tabs Pending/Confirmed/Processing/Shipped/Delivered/Returned/Cancelled. Drawer: customer, lines, totals, timeline, and:
 - **State machine**: Pending→Confirmed|Cancelled; Confirmed→Processing|Cancelled; Processing→Shipped|Cancelled; Shipped→Delivered|Returned; Delivered→Returned. Only legal next steps are offered. **Unpaid non-COD orders cannot ship**; Shipped requires courier + tracking number.
 - **Payment verification** for manual wallets: shows method, TrxID, sender number, expected amount → Approve (marks Paid, auto-confirms) / Reject (reason required, customer SMS'd).
 - **Dispatch**: courier select + tracking number (6–20 A–Z0–9-) → auto-issues packing slip.
 - **Refund**: Full / Partial (≤ remaining), reason, **separate "put items back in stock" toggle**, issues a **credit note referencing the invoice**; payment status → Refunded / Partly refunded.
 - **Documents** panel (invoice, packing slip, delivery note, credit notes, download PDF).
 - Staff activity + internal notes. Each status change SMS's the customer and updates `/track`.
5.7 **Abandoned carts** — open / reminded / recovered, value left, step where they left, Send reminder (email or SMS).
5.8 **Customers & CRM** — table with blob avatars, groups VIP/Regular/Wholesale, statuses Active/Inactive (no order 90 days)/Blocked, **Add customer** (phone required & unique), export CSV (permission + audit), profile drawer (LTV, AOV, points, birthday, address, recent orders, add points, change group, export data, block). **Insights** (top spenders, repeat buyers, lapsed, AOV by group). **Loyalty** (earn per ৳100, value of 100 pts, min redeem, expiry, birthday & anniversary rewards via daily 03:00 cron, manual adjust with reason → ledger). **Messages** inbox from the contact form (reply by email, mark handled, reopen).
5.9 **Marketing** — Coupons & campaigns; Promotions (scope product/category/whole shop, % or fixed, dates, pause); Automation flows (trigger Abandoned cart / Delivered / Gone quiet, delay, Email/SMS, message with `{first_name} {order_id} {bag_link}`, hourly cron); Newsletter (compose, schedule, audiences, test send, subscribers); Gift cards (issue with generated `GC-XXXX-XXXX`, lookup rate-limited, history, adjust, disable); Free gifts & BOGO (condition product/category/basket value → free gift or 2nd item %, gift stock cap); Flash deals (product, end time, linked promotion); Storefront blocks; Blog (title, slug, cover, rich body, Draft/Published); Merchandising (pins per rail with up/down/remove + rules).
5.10 **Notifications** (derived live via Supabase Realtime): orders awaiting payment verification, out-of-stock products (+ alert subscribers count), open messages, reviews awaiting moderation, failing tracking destinations, pending data-subject requests. Per-user read state; "Mark all read"; empty state "You are all caught up."
5.11 **Analytics & tracking** — first-party `events` table → dispatcher → destinations. Event stream (status Delivered/Failed/Retrying, payload drawer, replay failed), funnel by session, attribution last/first click by UTM/click-id, destinations (health Healthy/Degraded/Failing/Off, test event, run dispatcher now, redacted creds), event definitions catalogue with required props, data quality (completeness, dedupe by event_id, failures), consent & privacy (banner, retention, export/erasure requests), tracking settings (enable, test mode, sampling %, write timeout ms, retries, backoff, dispatcher interval, rotate IP salt), **Pixels** (GTM head + noscript, GA4, Meta, TikTok, custom head/body scripts — stored in DB, injected server-side in `app/layout.tsx`, PageView on every client navigation via a route-change listener; live preview of injected code), audit log (immutable).
5.12 **Point of sale** — Terminal: product grid with search, **barcode scan input (Enter adds)**, category chips; sale panel with customer picker (group prices apply), lines with qty steppers, discount % (capped by setting and `pos.discount` permission), subtotal/discount/total/VAT included, pay Cash (quick-tender buttons, change/short) / Card / bKash (TrxID), Charge, Hold cart, Clear; receipt modal (store header/footer from settings, Print / SMS / Done; prints the **charged** unit price). Held carts (resume). POS orders. Register (open with float, cash in/out with reason, close with counted cash → over/short recorded; payments blocked while closed if setting on). POS reports. POS settings (require register, round cash to nearest 10, max discount, receipt text, SMS receipts). POS sales decrement stock and write inventory movements.
5.13 **Operations** — Tax & shipping (Charges, Shipping methods incl. collection, Zones, Delivery page copy, **checkout preview simulator** using the same `priceBag()`), Payments (Stripe: enable, test/live, publishable key, write-only secret & webhook secret, label, webhook URL copy with events `checkout.session.completed`, `.expired`, `.async_payment_succeeded`, `.async_payment_failed`, return URLs, 30-min sessions; SSLCommerz: sandbox/live, store ID, write-only password, IPN URL; Manual methods: logo, name, type wallet/bank, number, account type personal/agent/merchant, account name, instructions, require TrxID; COD label/instructions, stays pending until collected), Invoices & documents (seller snapshot, per-type numbering prefix INV/CN/PS/DN, padding 1–10 default 6, include year/month, reset never/yearly/monthly, **atomic allocation via Postgres sequence/row lock**, void never delete, templates A4/A5/80mm thermal).
5.14 **Settings** — Site settings (store name, logo, favicon, support email/phone/address, **currency** from 21 ISO codes, locale, timezone, **10 themes** with light+dark preview cards, primary/secondary overrides), Homepage (hero copy/layout, section order & toggles), Integrations (§0 table), Footer, Legal & content pages, **Documentation** (in-app manual: searchable, audience filter Owner/Admin · Staff · Developer · Shopper, deep links, article = summary → why → when → steps → fields → Admin→Backend→DB→Storefront flow → permission → see also; stored as data with a test that fails on dead permission keys/routes/env vars), **Staff & roles** (members; permission matrix per role with `resource.action` keys, granting an action auto-grants `.view`, revoking view revokes all on resource, high-risk keys marked; **access log** of grants/revocations), Admins (accounts with dashboard access, last sign-in, hashed IP, 2FA), Profile (details, password ≥10 chars for admins, 2FA, sessions), Activity log.

---

## 6. Behaviour details

6.1 **Motion** — ease-out `cubic-bezier(.23,1,.32,1)` for UI; press feedback `scale(.97)` 140ms on buttons; drawers/sheets `translateY(-12px) scale(.98)` → none in 250ms; fades 200ms; toggles knob 250ms; hero rise 600ms. All disabled under reduced-motion.
6.2 **Toasts** — bottom-centre, auto-dismiss 3s, one at a time, used for every save/confirm.
6.3 **Validation copy** — keep the prototype's human messages (e.g. "Phone numbers are 11 digits starting with 01", "Postal codes are 4 digits", "Enter the 8–12 character transaction ID from your SMS").
6.4 **Avatars** — default is a deterministic blob from https://github.com/c0le0ni/blob-avatar (load `https://blob.coleoni.com/v2/embed.js`, `<blob-avatar shape color expression seed>`), seeded from FNV-1a hash of the lowercased email → shape (21), colour (10), expression (12), seed. Users may override (stored on `profiles.avatar`) or upload a photo (ImageKit, circular crop).
6.5 **Persistence** — guests: cart, wishlist, recently viewed in localStorage, merged into DB on sign-in.
6.6 **SEO** — `generateMetadata` per route from store settings, product JSON-LD, sitemap, robots, OpenGraph images via ImageKit transforms.

## 7. Design tokens (Soft Modern — default theme)
Font: **Archivo** variable (Google Fonts, `wdth 62..125`, `wght 100..900`). Display/headings uppercase, `font-stretch:118–125%`, tracking −0.02 to −0.035em. Body 14–17px/1.5–1.6.

| Token | Light | Dark |
|---|---|---|
| `--bg` | #EEECE8 | #0B1411 |
| `--bg2` | #E4E1DB | #101C17 |
| `--card` | #F8F7F4 | #14211C |
| `--ink` | #0D2B20 | #EDEAE3 |
| `--ink2` | #56625B | #A2ACA6 |
| `--line` | rgba(13,43,32,.12) | rgba(237,234,227,.12) |
| `--green` (primary) | #0E5A3B | #1C7A51 |
| `--onGreen` | #F4F2ED | #F4F2ED |
| `--brown` (secondary) | #8B4A32 | #A65B3D |
| `--mustard` (accent/focus) | #F2C232 | #F2C232 |
| `--ok` | #1E7A4C | #4CC28A |
| `--err` | #B23A2A | #F07B68 |
| `--glass` | rgba(238,236,232,.74) + blur 12px | rgba(11,20,17,.74) |
| `--scrim` | rgba(13,43,32,.38) | rgba(0,0,0,.55) |
| `--shadow` | 0 1px 2px rgba(13,43,32,.05), 0 12px 32px rgba(13,43,32,.08) | 0 1px 2px rgba(0,0,0,.3), 0 16px 40px rgba(0,0,0,.35) |

Other 9 themes (bg / card / ink / ink2 / primary / secondary / accent — light; dark variants in the prototype's `static THEMES`): Ocean Commerce, Sunset Market, Botanical, Luxury Editorial, Monochrome, Berry Pop, Indigo Tech, Citrus, High Contrast. Copy the exact hex arrays from `Component.THEMES` in the prototype into `themes.ts`.

Radii: pills 999px; buttons/inputs 12–14px; cards 18–24px; hero/collection images 22–28px. Heights: inputs 44–52px; primary CTA 52–56px. Section padding `clamp(56px,8vw,112px)` top, page gutter `clamp(16px,4vw,56px)`, content max 1440px. Product grid `repeat(auto-fill,minmax(240px,1fr))`, gap 28/18px.

Icons: Iconly (light + bold) — `iconly.js` in the bundle has every glyph used; port to an `<Icon name>` component (inline SVG).

## 8. Data model (Supabase, abbreviated)
`stores` (single row now, multi-tenant-ready: every table has `store_id`), `store_settings` (jsonb by section, versioned), `integrations` (provider, kind, config jsonb, `secret` via pgsodium/Vault, status, last_tested_at), `profiles` (user_id, name, phone, group, avatar jsonb, birthday, blocked), `addresses`, `categories` (parent_id, slug, nav_label, description, cover, filter_attrs text[], status, sort), `products`, `product_images`, `variants` (sku, colour, option, stock, barcode), `tier_prices` (product_id, group, price), `bundles`, `bundle_items`, `inventory_movements` (immutable), `carts`, `cart_items`, `orders` (currency, totals jsonb snapshot, status, payment_status, shipping_method, courier, tracking_no, trx_id, sender_no), `order_items`, `order_events`, `payments`, `refunds`, `documents` (type, number, ref_document_id, seller_snapshot jsonb, status), `number_sequences`, `coupons`, `coupon_redemptions`, `promotions`, `bogo_offers`, `flash_deals`, `gift_cards`, `gift_card_events`, `loyalty_ledger`, `reviews`, `stock_alerts`, `wishlists`, `messages`, `newsletter_subscribers`, `broadcasts`, `automation_flows`, `blocks` (homepage/storefront blocks), `posts`, `pages`, `events`, `event_deliveries`, `tracking_destinations`, `dsr_requests`, `roles`, `role_permissions`, `staff`, `access_log`, `audit_log`, `pos_registers`, `pos_sessions`, `pos_cash_moves`, `pos_held_carts`, `notifications_read`.
Postgres functions: `price_bag(cart jsonb)` mirror of the TS pure function (server is source of truth), `allocate_document_number(type)`, `has_permission(uid, key)`. Cron: hourly automations, daily 03:00 loyalty rewards, every-minute tracking dispatcher, nightly retention purge.

## 9. Build phases
1. Scaffold, theming engine (10 themes, SSR attribute), settings store, provider registry + ImageKit/SMTP adapters, auth, RLS, roles/permissions, admin shell.
2. Catalogue: categories (nested), products/variants/images, inventory ledger, storefront home/shop/PDP.
3. Cart & checkout: `priceBag`, promotions, coupons, BOGO, bundles, shipping/tax, gift cards, points, payments (COD, manual, Stripe, SSLCommerz), confirmation, tracking page.
4. Orders ops: state machine, verification, dispatch, refunds, documents/numbering, abandoned carts, notifications.
5. Customers, loyalty, messages, account area, avatars, reviews.
6. Marketing suite + storefront blocks + blog + merchandising.
7. Analytics/tracking pipeline + pixels + consent.
8. POS.
9. Documentation module, audit/access logs, e2e test pass at 360/768/1280/1920, Lighthouse ≥ 90 mobile.

## 10. Files in this bundle
- `Bazooka Bagz.dc.html` — full interactive prototype (storefront + admin + POS). Use `?screen=home|shop|pdp|cart|checkout|account|help|deals|blog|about|admin&tab=<adminTab>` to jump.
- `ProductCard.dc.html` — shared product card.
- `Bazooka Design System.dc.html` — tokens, type and component reference.
- `iconly.js` — icon set used.
- `support.js`, `image-slot.js` — prototype runtime only (do not port).


## B-extra. Store admin additions (latest prototype)
- **AI assistant** (`?screen=admin&tab=ai`): credit balance (plan includes N/month, resets monthly), usage ledger, product-description generator (product, tone Warm/Premium/Playful/Technical, length) → editable draft → save to product; top-up packs (100 / 500 / 2,000); provider = platform credits or tenant's own Anthropic/OpenAI/Gemini key (write-only, no credits used). Every AI action costs 1 credit and is blocked with a top-up prompt at 0. "Write with AI" button on the product editor Description field. Server: `ai_credits` ledger, atomic decrement, AiProvider interface (A1).
- **B2B & wholesale** (`tab=b2b`): Companies (buyers, price list, terms Prepaid/Net 15/Net 30, credit limit & used, approve/suspend, add + invite buyer), Price lists (rule, MOQ), Quote requests (send quote → becomes order). Gated to Business plan.
- **Automation** (`tab=automation`): Flows table, **Flow builder** (vertical step canvas: Trigger → Wait → Condition → Send email/SMS → Add tag → Give coupon; select a step to edit, move, delete, add after, Write with AI; per-step customer counts; Test run; Save) and **Email templates** (subject, preview text, body with {first_name} {order_id} {bag_items} {bag_link}, button label, live preview with sample data, Rewrite with AI, send test).


# INCODET ULTIMATE STOREFRONT
# MASTER DEVELOPMENT PROMPT — COMPLETE UNIVERSAL MULTI-TENANT COMMERCE SAAS

## CONTINUE THE EXISTING PROJECT, IMPLEMENT ALL REQUIRED FEATURES, AND MAINTAIN ALL DOCUMENTATION

---

# PART 1 — ROLE, OBJECTIVE AND NON-NEGOTIABLE RULES

## 1. Your role

Act as a principal SaaS architect, senior full-stack engineer, Supabase and PostgreSQL architect, security engineer, DevOps engineer, AI integration engineer, automation/workflow engineer, product architect and technical documentation specialist.

I already have an existing, partially developed and working application created using Claude Code.

**You are continuing the existing project. You are NOT starting a new project.**

Some frontend screens, components, dashboard functionality, storefront functionality, database structures, authentication, integrations and other features may already exist.

Your responsibilities are to:

1. Inspect and understand the existing application.
2. Preserve existing working functionality.
3. Identify incomplete, missing, duplicated and broken features.
4. Extend the existing architecture into a universal multi-tenant commerce SaaS.
5. Implement missing frontend and backend functionality incrementally.
6. Implement customer-owned Supabase project connections and tenant provisioning.
7. Build the Super Admin platform and manual tenant onboarding.
8. Implement subscriptions, entitlements, AI credits and usage-based purchasing.
9. Implement the public SaaS website and complete customer journey.
10. Implement the tenant storefront, admin, POS, B2B, courier, fraud prevention, AI and marketing automation systems.
11. Maintain and update all relevant existing project documentation.
12. Keep documentation, source code, database architecture, security and implementation progress synchronized.

**The existing source code is the authority for what is actually implemented. Documentation describes requirements, decisions and intended architecture. Never confuse the two.**

### Product identity

- Platform name: **Incodet Ultimate Storefront**
- Short name: **Incodet**
- First demonstration tenant: **BAZOOKA BAGZ**

BAZOOKA BAGZ is only the first demo tenant. It must never become the hardcoded identity or business model of the universal SaaS platform.

## 2. Non-negotiable development rules

- Do not rebuild the application from scratch.
- Do not discard existing working functionality.
- Do not replace the current dashboard unnecessarily.
- Do not replace the existing storefront unnecessarily.
- Do not create duplicate product catalogues, order systems, pricing engines, authentication systems, inventory services or staff systems.
- Do not upgrade frameworks or dependencies without a verified reason.
- Do not delete useful documentation or original references.
- Do not blindly overwrite database migrations.
- Do not reset existing databases.
- Do not silently change environment variable names.
- Do not fake integrations, AI generation, payment verification, courier bookings or automation execution.
- Do not report a feature as complete merely because its UI, button, mock or database table exists.
- Do not make production, billable or destructive changes without explicit approval.

Inspect first, plan second, implement incrementally, test continuously and update documentation alongside the code.

---

# PART 2 — EXISTING PROJECT AUDIT AND DESIGN PRESERVATION

## 3. Mandatory repository audit

Before modifying code or documentation, inspect the complete project.

Inspect:

- `package.json` and lockfile.
- Next.js and React versions.
- TypeScript configuration.
- `app/`, `src/app/` or existing routing structure.
- Components, hooks, utilities and services.
- API routes and Server Actions.
- Middleware.
- Supabase clients and generated database types.
- Database migrations and RLS policies.
- Authentication, sessions, roles and permissions.
- Environment configuration.
- Tailwind configuration and CSS variables.
- Fonts and icon libraries.
- Existing storefront.
- Existing admin dashboard.
- Existing POS.
- Existing integrations.
- AI features, if any.
- Automation features, if any.
- Existing tests.
- Deployment configuration.
- Git branches, working tree and uncommitted changes.
- All relevant existing documentation.

Run existing application checks where possible. Establish the baseline for typecheck, lint, formatting, tests and production build.

### 3.1 Protect Git

- Run `git status`.
- Identify the current branch.
- Preserve all uncommitted changes.
- Never use `git reset --hard`.
- Never delete untracked user work.
- Never force-push.
- Never overwrite another developer's work.
- Do not commit automatically unless requested.

### 3.2 Inspect original design references

Inspect the actual directory:

`docs/references/`

Discover its real structure and review relevant files, especially where they exist:

- `Bazooka Bagz.dc.html`
- `ProductCard.dc.html`
- `Bazooka Design System.dc.html`
- `iconly.js`
- `support.js`
- `image-slot.js`
- Original briefs.
- Visual references.
- Component sources.
- Other supplied design and technical documents.

Open interactive HTML prototypes in a browser when possible. Inspect their actual styles, design tokens, interactions, themes and component logic.

Do not modify original reference files.

Record the exact paths inspected in `docs/REFERENCE_INVENTORY.md`.

Never claim that a reference was inspected if it was unavailable.

### 3.3 Existing implementation report

Classify every major feature using these statuses:

| Status | Meaning |
|---|---|
| Implemented | Working source code verified |
| Partially implemented | Some functionality exists |
| UI only | Screen exists without complete backend integration |
| Mocked | Demonstration data or simulated operations |
| Planned | Requirement documented but not implemented |
| Broken | Existing functionality fails |
| Needs verification | Evidence is insufficient |
| Blocked | Cannot proceed because of a dependency or decision |

Identify:

- Existing routes and screens.
- Reusable components.
- Existing business logic.
- Existing data services and schema.
- Existing Supabase architecture.
- Existing authentication and permissions.
- Existing integrations.
- Existing tests.
- Missing functionality.
- Architectural conflicts.
- Security risks.
- Functionality to preserve.

Provide a concise audit before implementation, then continue with the next safe and dependency-ready phase.

---

# PART 3 — PRODUCT AND SAAS ARCHITECTURE

## 4. Universal SaaS business model

Incodet is a subscription-based universal commerce SaaS.

Businesses subscribe to use the platform. Each business receives an independently configured tenant environment.

The platform must support:

- Fashion and apparel.
- Electronics.
- Cosmetics.
- Grocery.
- Furniture.
- Wholesale.
- Distributors.
- B2B suppliers.
- Multi-branch retailers.
- General commerce businesses.
- Other supported physical or digital commerce businesses.

Do not hardcode one company's business name, branding, products, currency, terminology or business rules.

## 5. Separate control plane and tenant data plane

### A. Central SaaS control plane

Use a dedicated central Supabase project for platform-level data:

- Super Admin accounts.
- Platform staff and permissions.
- Public SaaS website CMS.
- Customer enquiries and demo requests.
- SaaS customers and tenant registry.
- SaaS orders.
- Plans and versioned plan definitions.
- Subscriptions.
- Platform invoices and subscription payments.
- Add-ons.
- Entitlements and usage limits.
- AI credit allocations, purchases and usage accounting.
- Platform AI provider and model configuration.
- Tenant Supabase connection metadata.
- Secure secret references.
- Provisioning jobs and status.
- Migration history.
- Tenant onboarding and invitations metadata.
- Domain routing.
- Central integration/provider registry.
- Platform automation and scheduled job metadata where needed.
- Platform support ticket registry.
- Platform audit logs.
- Non-sensitive tenant health and usage metrics.

The control plane is the source of truth for tenant registration, subscriptions, entitlements, platform AI-credit allocation and platform-level usage accounting.

It must not become the shared commerce database for all tenants.

### B. Dedicated tenant Supabase project

Each tenant receives one dedicated production Supabase project by default.

Each tenant's own project stores its business data:

- Products and variants.
- Categories and attributes.
- Product media references.
- Product pricing and promotions.
- Customers and customer accounts.
- Customer addresses.
- Orders and order lines.
- Tenant sales payments.
- Customer invoices and business documents.
- Inventory and stock movements.
- Warehouses and transfers.
- Suppliers and purchase orders.
- POS registers and transactions.
- B2B companies and buyers.
- Business locations.
- B2B price lists, credit ledger and purchase orders.
- Tenant staff, roles and permissions.
- Store branding and configuration.
- Storefront CMS content.
- Tenant integrations and credentials references.
- Courier connections and shipments.
- Fraud risk profiles and history.
- Tenant AI content history and generated asset references.
- Automation definitions, runs and tenant activity.
- Tenant audit records.

Different tenants must not share their commerce databases.

### C. Keep these identities separate

Document and enforce the distinction between:

- SaaS platform.
- SaaS tenant.
- Tenant Supabase project.
- Tenant storefront.
- Store branch.
- Warehouse.
- B2B customer company.
- Platform Super Admin.
- Platform staff.
- Tenant Owner.
- Tenant Staff.
- B2B Buyer.

A B2B customer company belongs to a tenant. It is not automatically another SaaS tenant.

---

# PART 4 — CUSTOMER-OWNED SUPABASE CONNECTION

## 6. Default Supabase connection model

The default onboarding model is:

**Every customer provides their own existing Supabase project and authorizes Incodet to configure it.**

The Super Admin connects and initializes that project from a protected dashboard.

Do not assume all customers will use the platform owner's Supabase organization.

Do not assume Incodet must create a new Supabase project for every tenant.

Optional platform-managed project creation may be supported as a separate mode, but customer-owned project attachment is the default.

## 7. Credential categories

Keep three credential categories distinct.

### A. Application project credentials

- Project URL.
- Project reference.
- Publishable key.
- Legacy anon key compatibility where required.

### B. Privileged server-side API credential

- Current Supabase secret key where required.
- Legacy service-role compatibility for older projects where necessary.

Use only for authorized server-side administration, such as Auth Admin operations. Never expose this credential to the browser.

### C. PostgreSQL migration connection

Accept a secure PostgreSQL connection string or individual connection parameters:

- Host.
- Port.
- Database.
- Username.
- Password.
- SSL/connection mode.

Support the appropriate direct or pooler connection for the deployment environment.

A publishable key cannot apply database migrations. A secret API key is not a substitute for PostgreSQL connection credentials.

## 8. Credential protection

Mandatory:

- HTTPS.
- Authenticated server-side submission.
- Masked credential fields.
- No credentials in URLs or query strings.
- No credentials in browser local storage.
- No credentials in logs or error messages.
- Clear sensitive fields after submission.
- Secure managed KMS or secret vault where available.
- Otherwise use reviewed envelope encryption with encryption keys outside the database.
- Store secret references in the control plane.
- Support replacement, rotation and revocation.
- Audit all privileged credential operations.

Never ask for a customer's Supabase account password.

Never assume a deprecated or unsupported encryption extension is the default. Review the selected secret-management approach and its current support status.

The customer must explicitly authorize project inspection, schema changes, Auth configuration, Storage configuration and provisioning operations.

---

# PART 5 — SUPER ADMIN AND MANUAL TENANT ONBOARDING

## 9. Super Admin platform

Build a full Super Admin dashboard with navigation for:

- Overview.
- SaaS customers.
- Tenant management.
- Manual tenant creation.
- SaaS orders.
- Plans and pricing.
- Subscriptions.
- Platform payments.
- Platform invoices.
- Supabase infrastructure.
- Provisioning jobs.
- Tenant connections and health.
- Staff and platform roles.
- Entitlements and plan limits.
- AI providers and models.
- AI credit management.
- AI credit sales.
- Usage and cost analytics.
- Courier and fraud provider directory.
- Integration registry.
- Automation monitoring.
- CMS.
- Blog and resources.
- Tutorials.
- Support tickets.
- Platform notifications.
- Audit logs.
- Platform settings.

All Super Admin screens require server-side authorization. Use the existing platform authentication architecture or extend it safely.

## 10. Manual tenant creation by Super Admin

This is a mandatory onboarding method in addition to public self-service signup.

Create:

**Super Admin → Tenants → Create Tenant**

Super Admin must be able to create a tenant manually by collecting and entering the real details of that customer.

### Step 1 — Customer and business information

Collect:

- Tenant/business name.
- Legal business name, where applicable.
- Business email.
- Primary owner email.
- Contact phone.
- Country.
- Address.
- Default currency.
- Timezone.
- Language/locale.
- Preferred tenant domain or subdomain.
- Business category.
- Storefront name.
- Selected subscription plan.
- Subscription start/effective date.
- Trial or commercial arrangement, where applicable.

The customer email address must be the primary tenant identity and lookup field, with uniqueness and duplicate detection.

Do not use email alone as proof of ownership. Verify the owner's identity through the approved invitation and verification process.

Allow the Super Admin to find an existing customer using their exact email address and check whether a tenant, invitation, subscription or pending setup already exists.

### Step 2 — Customer Supabase project connection

Super Admin manually enters the Supabase details supplied by that specific tenant.

Collect the appropriate:

- Project name.
- Project reference.
- Project URL.
- Publishable key.
- Server-side secret API key.
- PostgreSQL connection details.
- SSL/connection mode.

Use the secure credential handling and project verification rules already defined in this prompt.

The credentials must belong to the selected tenant's project and must never be shared with another tenant.

If the customer has not yet supplied the required details, save the tenant as a draft or awaiting-credentials record. Do not invent credentials or create a billable project automatically.

### Step 3 — Initial staff configuration

Super Admin must be able to configure the initial actual tenant staff during manual onboarding.

Provide a staff setup screen with repeatable staff entries containing:

- Staff member's real name.
- Individual email address.
- Optional phone.
- Initial role.
- Permission profile.
- Branch/location access, if applicable.
- Invitation status.

Support:

- Tenant Owner.
- Administrator.
- Store Manager.
- Sales Manager.
- Sales Staff.
- Inventory Manager.
- Inventory Staff.
- Accountant.
- Marketing Manager.
- Customer Support.
- Custom roles, where permitted.

Do not create fictional staff accounts.

Do not reuse one email address across multiple staff identities.

Check the selected plan's staff-seat entitlement before issuing invitations.

The Super Admin may prepare multiple staff invitations, but each real person must receive an individual secure invitation and set their own password.

Never ask the Super Admin or tenant owner to create or store plain-text staff passwords.

### Step 4 — Subscription and entitlements

Assign the selected plan and initialize:

- Plan version.
- Subscription status.
- Start and renewal dates.
- Trial status, if applicable.
- Staff seat limit.
- AI monthly credits.
- AI image/text permissions.
- Automation feature entitlements.
- Courier limits.
- Fraud-check usage allowances where applicable.
- Product, order and storage limits.
- Other plan features.

The Super Admin may grant an explicitly approved complimentary or custom subscription only through a permission-protected action requiring a reason and audit record.

Never mark a paid subscription as paid without a verified payment or approved administrative adjustment.

### Step 5 — Provisioning and staff invitations

Run the same reusable provisioning service used by public signup.

After successful database initialization:

- Create/verify the tenant owner's Auth invitation.
- Assign the Tenant Owner role.
- Create staff profiles and role assignments for the configured actual employees.
- Issue individual invitations for each approved staff member.
- Record invitation statuses.
- Allow failed invitations to be retried safely.
- Send the relevant onboarding instructions.

The owner and staff must set their own passwords using secure expiring invitation links.

### Step 6 — Completion

Show a detailed provisioning summary:

- Tenant record.
- Customer email.
- Supabase project identity.
- Database version.
- Auth setup.
- Storage setup.
- RLS setup.
- Initial roles and permissions.
- Subscription and entitlements.
- AI credits.
- Staff invitations.
- Domain status.
- Health checks.
- Outstanding actions.

Do not mark the tenant Ready until all critical checks pass.

### Manual onboarding safety rules

- Manual tenant creation must be idempotent.
- Detect duplicate tenant email and project assignment.
- Never overwrite another tenant's project mapping.
- Allow safe save-and-resume.
- Use status tracking.
- Audit every Super Admin action.
- Do not create fake employee accounts.
- Do not use email as a replacement for secure credential transmission.
- Do not silently send invitations during an incomplete setup.
- Require explicit confirmation before applying customer database changes.

## 11. Public self-service onboarding

Keep the public customer journey available:

Public website → choose plan → signup → checkout/trial → verified SaaS order → tenant provisioning → customer Supabase project connection → schema inspection → initialization → owner invitation → tenant login.

Both public onboarding and manual Super Admin onboarding must call the same tenant provisioning services and use the same validation, database initialization, invitation and audit logic.

Do not build two separate and inconsistent provisioning implementations.

## 12. Provisioning lifecycle

Use durable server-side jobs with observable states, for example:

```text
draft
requested
validating_customer
validating_credentials
verifying_project_identity
inspecting_database
awaiting_schema_approval
applying_migrations
configuring_auth
configuring_storage
configuring_rls
initializing_roles
configuring_initial_staff
applying_entitlements
initializing_ai_credits
health_check
inviting_owner
inviting_staff
ready
failed
```

Persist:

- Step status.
- Attempt count.
- Started and completed timestamps.
- Safe logs.
- Error category.
- Retry state.
- Operator actions.

Provisioning must be idempotent and resumable.

Do not mark a tenant ready until critical checks pass.

---

# PART 6 — DATABASE MIGRATIONS, AUTHENTICATION AND STAFF

## 13. Database initialization

All tenants receive the same compatible full application schema.

Subscription plans control features and usage limits through entitlements, not by creating completely different database schemas for each plan.

Use versioned migrations maintained in source control.

Before migration:

1. Inspect the existing database.
2. Check migration history.
3. Detect existing tables, policies and conflicting structures.
4. Identify existing data.
5. Generate an installation/migration plan.
6. Identify destructive operations.
7. Show preview and risks.
8. Obtain explicit approval where required.
9. Apply approved changes.
10. Verify schema and data integrity.

Never reset or blindly overwrite an existing customer database.

Use expand/contract migrations for changes that could affect deployed tenant projects.

Record migration versions and status.

For rollout to multiple tenants, use canary and controlled batches. Stop later batches after a failure. Do not claim migrations already applied to other tenants have been rolled back automatically.

## 14. Auth and tenant session isolation

Super Admin authentication belongs to the control plane.

Tenant owner and staff authentication belongs to the relevant tenant project.

For each tenant request:

1. Resolve the tenant through trusted server-side domain/workspace mapping.
2. Check tenant and provisioning status.
3. Load the tenant project assignment.
4. Create a request-scoped tenant Supabase client.
5. Validate the session against the correct project.
6. Load current subscription entitlements.
7. Load staff permissions.
8. Authorize the operation.

Never trust a browser-supplied tenant ID or Supabase project URL.

Do not use a mutable global Supabase client shared across tenants.

Do not assume sessions are transferable across independent Supabase projects.

## 15. Staff, roles and plan seat limits

Initialize the tenant's staff infrastructure:

- Profiles.
- Memberships.
- Role definitions.
- Permission definitions.
- Role-permission assignments.
- Branch/location assignments.
- Invitations.
- Staff status.
- Audit records.

Default roles:

- Tenant Owner.
- Administrator.
- Store Manager.
- Sales Manager.
- Sales Staff.
- Inventory Manager.
- Inventory Staff.
- Accountant.
- Marketing Manager.
- Customer Support.

Allow custom roles when enabled by the plan.

Enforce staff-seat limits server-side before sending invitations.

On upgrade, increase seats after verified payment.

On downgrade:

- Preserve existing staff.
- Never silently delete staff.
- Apply the new limit at the configured effective date.
- Block new invitations when the limit is reached.
- Show a warning where current staff exceed the limit.

Keep platform staff, tenant staff and B2B buyers separate.

---

# PART 7 — SUBSCRIPTIONS, BILLING AND ENTITLEMENTS

## 16. Central plan management

The control plane must manage:

- Plan name and description.
- Plan version.
- Monthly and annual prices.
- Currency.
- Trial configuration.
- Included features.
- Limits.
- Add-ons.
- Public visibility.
- Recommended status.
- Effective dates.

Potential plans: Free, Starter, Professional, Business and Enterprise. Actual plan values are configurable by Super Admin.

Do not hardcode commercial pricing or trial/grace periods.

## 17. Entitlement system

Create one authoritative server-side entitlement service.

Potential entitlements:

- B2B.
- Advanced inventory.
- Multiple warehouses.
- Workflow automation.
- Number of active automations.
- Automation execution allowance.
- Integration limit.
- Connected courier limit.
- Automatic courier booking.
- Advanced fraud prevention.
- Staff seat limit.
- Product limit.
- Order limit.
- Storage limit.
- Custom domain.
- POS register limit.
- AI assistant.
- AI text generation.
- AI image generation.
- Monthly AI credits.
- AI credit pack purchases.
- Advanced AI features.
- Analytics features.

Enforce entitlements in navigation, Server Actions, APIs, background jobs and database operations where necessary.

Hiding a button in the UI is not security.

## 18. Subscription upgrades and downgrades

Upgrade:

1. Tenant selects a new plan.
2. Server calculates the price and effective date.
3. Payment is verified.
4. Control-plane subscription is updated.
5. Entitlements are recalculated.
6. Cache is invalidated.
7. Tenant access refreshes.

Never unlock paid features simply because a browser returned to a success page.

Downgrade:

- Apply the agreed effective date.
- Preserve data.
- Do not silently delete features' underlying data.
- Restrict new usage when the new limit applies.
- Show warnings.
- Provide export and cancellation options.
- Follow the configured retention policy.

Keep separate records for SaaS subscription payments, tenant product sales, tenant customer invoices and Supabase infrastructure costs.

---

# PART 8 — PUBLIC INCODET WEBSITE AND CUSTOMER JOURNEY

## 19. Public SaaS website

Build a polished public marketing website for Incodet.

Use `https://ezycourse.com/` as inspiration for website information architecture, feature discovery, product pages, pricing, tutorials, resources, signup and support.

Do not copy its branding, wording, images, layout or exact design.

Required pages:

- Homepage.
- Product overview.
- Feature directory.
- Feature detail pages.
- Industry solutions.
- Pricing.
- Plan comparison.
- Integrations.
- Templates.
- Customer stories.
- About.
- Team.
- Contact.
- Demo booking.
- Blog.
- Guides.
- Tutorials.
- Webinars.
- Help centre.
- FAQs.
- Security.
- Changelog.
- Status.
- Legal pages.
- Signup and login.

## 20. Homepage

Include:

- Hero.
- Product dashboard preview.
- Interactive product tour.
- Benefits.
- Main features.
- How it works.
- Industry solutions.
- Security.
- Pricing preview.
- Customer stories.
- Tutorial videos.
- Help and support.
- FAQs.
- Calls to action.
- Footer.

Use real components from the current application when possible. Use clearly labelled synthetic demo data otherwise.

## 21. Feature pages

Provide dedicated feature information for:

- Multi-tenancy.
- White-label storefront.
- Product management.
- Smart product scanner.
- Inventory.
- Warehouses.
- Orders.
- B2B.
- Pricing.
- Payments.
- Invoices.
- Marketing.
- Customer automation.
- AI content studio.
- AI image generation.
- AI credits.
- Integrations.
- Courier automation.
- Customer fraud prevention.
- Analytics.
- Staff.
- Permissions.
- Domains.
- Security.
- POS.

Each feature page should contain benefits, feature descriptions, screenshots/interface previews, workflow, related features, plan availability, FAQ and CTA.

## 22. Pricing and customer journey

Pricing pages must use central plan data.

Include monthly/annual selection, feature comparison, usage limits, add-ons, trials and contact sales.

Customer journey:

```text
Public website
    ↓
Explore product
    ↓
Choose plan
    ↓
Signup
    ↓
Checkout or eligible trial
    ↓
SaaS order created
    ↓
Payment verification
    ↓
Super Admin approval if required
    ↓
Tenant Supabase connection
    ↓
Database inspection and approval
    ↓
Schema initialization
    ↓
Auth, Storage and RLS setup
    ↓
Staff roles initialized
    ↓
Initial staff configured
    ↓
Subscription and AI credits applied
    ↓
Owner and staff invitations
    ↓
Owner sets password
    ↓
Tenant login
    ↓
Business onboarding
    ↓
Tenant dashboard
```

Every step must have accurate status handling.

---

# PART 9 — TENANT STOREFRONT, ADMIN AND POS

## 23. White-label tenant storefront

Preserve the existing BAZOOKA BAGZ prototype as the first tenant demo, but make the system fully white-label.

Tenant settings must control:

- Store name.
- Logo.
- Favicon.
- Theme.
- Colours.
- Font.
- Currency.
- Language and locale.
- Timezone.
- Contact details.
- Domain.
- Homepage content.
- Footer.
- Legal content.
- Integrations.

## 24. Storefront routes

Preserve and extend:

- Home.
- Shop/catalogue.
- Nested categories.
- Product detail.
- Deals.
- Cart.
- Checkout.
- Order confirmation.
- Wishlist.
- Customer accounts.
- Sign-in.
- Sign-up.
- Password reset.
- Tracking.
- Blog.
- About.
- Help.
- Contact.

### Homepage sections

Support configurable sections:

- Announcement.
- Header.
- Hero.
- Categories.
- Offers.
- Best sellers.
- Flash deals.
- Banners.
- Trending.
- New arrivals.
- Top rated.
- Recently viewed.
- Collections.
- Editorial sections.
- All products.
- Trust badges.
- Videos.
- Testimonials.
- Newsletter.
- Footer.

### Product cards and details

Product cards should support:

- Product imagery.
- Badges.
- Wishlist.
- Variant selection.
- Add-to-bag.
- Quick-view or options modal.

Preserve the current product-card design. Use a consistent 4:5 image ratio where appropriate.

Product detail should support gallery, zoom/lightbox, variants, stock alerts, price alerts, reviews/moderation, accordions, product recommendations and SEO.

Catalogue must support configurable filters and pagination, with 12 items as the default unless the existing implementation specifies otherwise.

## 25. Visual system and themes

Inspect the original prototype and extract its real theme configuration.

Preserve:

- Archivo variable font with the existing width axis range where used.
- Existing Iconly icon library and `iconly.js`.
- Existing pill CTA style.
- Existing input radii.
- Existing card radii.
- Original hero composition.
- Existing design tokens.
- Existing responsive behavior.

Support the intended ten themes with light and dark variants, using the actual prototype's `Component.THEMES` definitions rather than inventing replacements.

The Soft Modern theme may be the default if this matches the current prototype.

Do not regress existing responsive layouts or theme switching.

## 26. Admin dashboard

Preserve current navigation and extend it with:

**Store overview**
- Dashboard.
- Revenue and order overview.
- Alerts.
- Activity.

**Catalog**
- Products.
- Categories.
- Variants.
- Attributes.
- Inventory.
- Bundles.
- Reviews.
- Merchandising.

**Sales**
- Customers.
- Orders.
- Abandoned carts.
- Insights.
- Loyalty.
- Messages.

**Marketing**
- Campaigns.
- Coupons.
- Promotions.
- Automation.
- Newsletter.
- Gift cards.
- BOGO.
- Flash deals.
- Storefront blocks.
- Blog.

**AI Studio**
- AI content generation.
- AI image generation.
- AI credit balance.
- AI usage history.
- Generated assets.
- AI settings where authorized.

**Analytics and tracking**
- Reports.
- Conversion funnel.
- Attribution.
- Tracking events.
- Pixel configuration.
- Data quality.

**POS**
- Terminal.
- Register.
- Receipts.
- Cash movements.
- Reports.

**Operations**
- Shipping.
- Courier connections.
- Shipments.
- Customer risk and fraud.
- Tax.
- Payments.
- Invoices.

**Settings**
- Brand.
- Homepage.
- Integrations.
- Footer.
- Legal.
- Documents.
- Staff.
- Roles.
- Profile.
- Activity.
- Subscription.
- Domains.
- Support.
- Customer Risk & Fraud.
- AI and credit usage.
- Automation preferences.

Reuse existing implementations rather than creating duplicate modules.

## 27. Products and shared pricing engine

Support:

- Products.
- Variants.
- Categories.
- Attributes.
- SKU.
- Barcode.
- Images.
- SEO.
- Wholesale tiers.
- Promotions.
- Discounts.
- Product bundles.

Create one authoritative `priceBag()` or equivalent service shared by storefront, cart, checkout, POS and server order creation.

Pricing sequence should support:

1. Subtotal.
2. Promotion.
3. BOGO/bundle.
4. Coupon.
5. Shipping.
6. Tax.
7. Gift card.
8. Loyalty.
9. Final total.

Validate all pricing server-side.

Use integer minor units and ISO currency codes.

Save immutable price snapshots with orders.

## 28. Inventory and warehouses

Support:

- On-hand stock.
- Reserved stock.
- Available stock.
- Multiple warehouses.
- Transfers.
- Adjustments.
- Suppliers.
- Purchase orders.
- Low-stock alerts.
- Immutable stock movement ledger.
- Inventory valuation where cost data exists.

Use transaction-safe inventory operations. POS and storefront orders must use the same inventory service.

## 29. Orders and documents

Support:

- Order confirmation.
- Processing.
- Payment verification.
- Dispatch.
- Courier booking.
- Tracking.
- Delivery.
- Failed delivery.
- Return.
- Refund.
- Credit notes.
- Customer invoices.
- Packing slips.
- Delivery notes.
- Staff activity.

Unpaid non-COD orders must never be shipped.

Manual payment claims must be verified by authorized staff or a payment provider.

Refunds must correctly handle stock restoration and credit-note behavior.

Issued invoices and financial documents must be immutable snapshots, have atomic numbering and be voided rather than deleted.

Preserve the existing order state machine if it is correct. Extend it carefully without creating conflicting states.

## 30. Customer management

Support:

- Customer profiles.
- Groups and segments.
- Addresses.
- Loyalty.
- Gift cards.
- Wishlist.
- Reviews.
- Messages.
- Customer insights.
- Order history.
- Export.
- Privacy requests.
- Risk profile.

## 31. Marketing

Support:

- Coupons.
- Promotions.
- Bundles.
- BOGO.
- Flash deals.
- Gift cards.
- Newsletters.
- Abandoned carts.
- Customer segments.
- Campaigns.
- Automation.
- Storefront content blocks.
- Blog.
- Merchandising.

## 32. POS

Preserve and extend:

- Terminal.
- Barcode input/scanning.
- Product search.
- Cart.
- Customer selection.
- Discounts with permissions.
- Payment.
- Held carts.
- Register.
- Cash movements.
- Receipts.
- POS orders.
- Reports.
- POS settings.

Use the same product, pricing and inventory services as the online store.

## 33. B2B

Support:

- Company accounts.
- Company applications.
- Approval.
- Company-specific prices.
- Wholesale price lists.
- Quantity breaks.
- Net payment terms.
- Credit limits.
- Credit ledger.
- Multiple business locations.
- Multiple buyers.
- Buyer permissions.
- Purchase orders.
- Approval workflows.
- Business invoices.
- Statements.

B2B companies exist inside a tenant database, not in the central tenant registry.

---

# PART 10 — UNIVERSAL COURIER AND SHIPPING AUTOMATION

## 34. Courier integration architecture

Build a provider-independent courier platform supporting Bangladesh and international courier companies.

Potential Bangladesh providers:

- Pathao.
- Steadfast.
- RedX.
- Paperfly.
- eCourier.
- Sundarban Courier.
- SA Paribahan.
- CarryBee.
- Delivery Tiger.
- Other eligible providers.

Potential international providers:

- DHL.
- FedEx.
- UPS.
- Aramex.
- DPD.
- Royal Mail.
- USPS.
- Canada Post.
- Australia Post.
- Other eligible providers.

These are possible integrations, not a claim that every provider has a public API or supports all operations.

Do not hardcode the provider list in core business logic. Build a provider registry and extensible adapter architecture.

## 35. Courier directory and merchant connection

Create:

**Admin → Settings → Integrations → Courier Services**

The directory must support:

- Search and browse providers.
- Country and region filters.
- Provider logos and descriptions.
- Supported delivery locations.
- Supported capabilities.
- Official documentation links.
- Merchant registration requirements.
- Credential configuration.
- Test connection.
- Connect/disconnect.
- Credential replacement and rotation.
- Connection status.

Statuses:

- Not Connected.
- Credentials Required.
- Testing.
- Connected.
- Invalid Credentials.
- Error.
- Temporarily Unavailable.

Every tenant connects its own merchant courier account and uses its own API credentials.

Never share courier credentials between tenants.

Use only officially documented and merchant-authorized APIs. Do not scrape private dashboards or reverse-engineer protected endpoints.

## 36. Standard courier adapter

Create a common adapter contract, implementing only capabilities supported by each provider:

- `validateCredentials`
- `getCapabilities`
- `getDeliveryCoverage`
- `getDeliveryQuote`
- `createShipment`
- `cancelShipment`
- `schedulePickup`
- `getShipmentStatus`
- `getTrackingDetails`
- `verifyWebhook`
- `handleWebhook`
- `getCODSettlement`
- `getShipmentLabel`

A provider that does not support an operation must return an explicit unsupported-capability status. Never pretend an operation succeeded.

## 37. Cheapest eligible courier comparison

Before booking a shipment, compare all eligible connected courier providers.

For each provider with live quotation support:

1. Submit the shipment details.
2. Retrieve a live quotation.
3. Normalize the result.
4. Calculate the comparable total delivery cost.
5. Compare eligible quotes.
6. Select the cheapest according to tenant rules.

Consider available charges:

- Base delivery.
- Pickup and delivery zone.
- Parcel weight and dimensions.
- Remote-area surcharges.
- COD charges.
- Return charges when available.
- Handling.
- Insurance.
- VAT and other disclosed fees.
- Delivery speed/service level.

Do not treat an incomplete quote or estimated rate card as a confirmed live quote.

Where live quote APIs are not supported, allow a merchant-maintained rate card but clearly label the result as an estimate.

Show a comparison table containing provider, quote, estimated delivery time, COD support, included services and quote status.

## 38. Merchant shipping rules

Allow each tenant to configure:

- Cheapest eligible courier.
- Preferred courier, then cheapest alternative.
- Cheapest within a delivery-time target.
- Excluded providers.
- Destination-based preferences.
- Shipment-type preferences.
- Minimum and maximum delivery cost.
- Automatic courier selection.
- Automatic booking.
- Maximum acceptable quote-to-book price difference.

Allow manual override for individual orders.

If there is no reliable live quote, explain the limitation and request manual selection or approval.

## 39. Automatic shipment booking

Allow a tenant to enable automatic booking after an order reaches its configured confirmed status.

Before booking:

- Validate order eligibility.
- Check fraud/risk decision.
- Check required advance delivery payment.
- Validate recipient and address.
- Validate parcel weight and dimensions.
- Obtain or refresh quotes.
- Choose the provider.
- Submit booking through the tenant's merchant account.
- Pass only necessary recipient, address, parcel and COD details.
- Save provider shipment ID.
- Save tracking number and tracking URL.
- Save quote and final charges.
- Save booking response and audit history.
- Update fulfillment status.
- Notify the customer through enabled channels.

Never book automatically when the order is on fraud hold, required payment is unpaid, address is invalid or booking has failed.

Automatic booking must be explicitly enabled by the merchant after at least one courier connection is tested.

## 40. Tracking, status and COD reconciliation

Support provider webhooks where available and scheduled polling as a permitted fallback.

Normalize tracking into a common lifecycle:

- Pending.
- Quote Received.
- Booking Processing.
- Booked.
- Pickup Scheduled.
- Picked Up.
- In Transit.
- Arrived at Hub.
- Out for Delivery.
- Delivered.
- Delivery Failed.
- On Hold.
- Returned.
- Return in Transit.
- Cancelled.
- Lost.
- Exception.

Show chronological shipment history inside order details.

Provide a secure customer-facing tracking page/URL.

Notify customers on relevant status changes subject to tenant settings and customer consent.

Support COD reconciliation and courier settlement records where provider data permits.

Never mark an order delivered because a booking succeeded.

Never mark COD funds received without verified provider evidence or reconciliation.

## 41. Courier reliability

Implement:

- Idempotent shipment creation.
- Duplicate-booking prevention.
- Signed webhook verification where supported.
- Replay protection.
- Retry with backoff.
- Dead-letter/manual-review state.
- Timeouts and rate-limit handling.
- Audit logs.
- Immutable quote/booking snapshots.
- Safe cancellation.
- COD reconciliation.

If a quote changes beyond the merchant's tolerance before booking, stop and request approval.

---

# PART 11 — MANDATORY SMARTPOSBD FRAUD CHECKER INTEGRATION

## 42. Primary Bangladesh fraud-check provider

Integrate **Free Fraud Checker by SmartPOSBD** as the primary Bangladesh customer-risk screening integration.

Website:

`https://fraudchecker.smartposbd.com/`

Official developer documentation:

`https://fraudchecker.smartposbd.com/bn/api-docs`

API base:

`https://fraudchecker.smartposbd.com/api/v1`

Production endpoint:

`POST https://fraudchecker.smartposbd.com/api/v1/fraud-check`

Authentication:

`X-API-KEY: <merchant_api_key>`

Request example:

```json
{
  "phone": "01XXXXXXXXX"
}
```

The provider advertises:

- 1,000 free screening API requests per merchant per month.
- 60 requests per minute.
- Courier screening across Steadfast, Pathao, RedX, CarryBee and Paperfly.
- Overall delivery score and risk status.
- Total parcels.
- Successful deliveries.
- Cancellations.
- Courier-specific delivery and return statistics.
- Community fraud reports where available.

Treat these advertised allowances as configurable provider metadata, not permanent hardcoded guarantees. Verify current documentation and terms during implementation.

SmartPOSBD is the mandatory primary Bangladesh provider. Do not leave this integration as a placeholder or merely a future idea.

At the same time, preserve a provider-independent adapter system for alternative countries and future fraud providers.

## 43. Merchant connection

Create:

**Admin → Settings → Integrations → Customer Fraud Checker**

Add a SmartPOSBD integration card that allows each tenant to:

- Obtain its own API key from SmartPOSBD.
- Enter the merchant API key securely.
- Test the connection.
- Enable or disable the integration.
- Replace or revoke the key.
- View connection status.
- View monthly usage and allowance where available.
- See last successful check and last error.

Statuses:

- Not Connected.
- Connected.
- Invalid Credentials.
- Rate Limited.
- Monthly Allowance Exhausted.
- Service Unavailable.
- Disabled.

Each tenant must use its own authorized merchant key unless a separately approved platform-sponsored arrangement is explicitly implemented. Never distribute one merchant's key to other tenants.

## 44. Server-side fraud API implementation

Call the API only through a server-side integration service.

Never expose API keys to storefront JavaScript.

Use the documented POST endpoint, authentication header and phone format.

Normalize Bangladesh mobile numbers correctly, including country code handling, without silently changing valid international numbers.

Parse the actual documented API response.

Expected fields to support where returned:

- `score`
- `status`
- `total_parcel`
- `success_parcel`
- `cancel_parcel`
- `unresolved_reports`
- `community_reports`
- `response`

Inspect the actual current API documentation and response examples during implementation. Do not invent missing response fields or assume all fields are always present.

Show courier-by-courier statistics where provided.

Use source status and score as external evidence, not an unquestionable determination of fraud.

## 45. Risk classification

The advertised delivery policy is:

- Safe: score 80% or above.
- Moderate Risk: score 50–79%.
- High Risk: score below 50%.

Implement these as configurable tenant thresholds.

Do not hardcode them as the only possible risk model.

Keep the original SmartPOSBD score visible, alongside the Incodet internal risk decision.

Display:

- External provider score.
- External status.
- Internal risk category.
- Evidence and source.
- Sample size.
- Confidence.
- Last-checked time.

## 46. Free API usage and quota protection

The advertised free tier is 1,000 API requests per month and 60 requests per minute.

Implement:

- Per-tenant request accounting.
- Request deduplication.
- Provider-permitted caching.
- Configurable request limits.
- Usage warnings.
- Rate-limit handling.
- Monthly quota exhaustion handling.
- Service-unavailable fallback.
- Unknown/Unable to Verify status.
- No silent paid upgrade.

Do not repeatedly query when customers change unrelated checkout fields.

Use permitted cache keys and data retention. Do not assume a cache period that violates provider terms.

If the quota is exhausted, continue using tenant-owned customer order history and available courier information. Do not crash checkout.

Never silently purchase a paid plan or increase external service spend.

## 47. Internal customer-risk engine

Combine SmartPOSBD evidence with:

- Tenant's own order history.
- Connected courier shipment history where available.
- Verified merchant-submitted reports.
- Successful deliveries.
- Failed deliveries.
- Cancelled shipments.
- Refused/returned parcels.
- Repeat unsuccessful COD orders.
- Recency and reliability of evidence.
- Customer's existing successful purchase history.

Display:

- Excellent/Trusted.
- Low Risk.
- Medium Risk.
- High Risk.
- Blacklisted/Confirmed Merchant Restriction.
- New Customer/Unknown.
- Unable to Verify.

A new customer without delivery history is not automatically high risk.

Do not label a person definitively fraudulent based only on an algorithmic prediction.

Allow authorized staff to review risk details, add evidence-backed notes and override a decision with a mandatory reason, timestamp and staff identity.

Do not permanently blacklist a customer solely because of an uncertain third-party score.

## 48. Checkout risk policies

Create:

**Admin → Settings → Customer Risk & Fraud**

Suggested tenant-configurable policies:

**Trusted / Low Risk**
- Normal checkout.
- COD permitted according to store settings.
- No additional deposit.

**Moderate Risk**
- Internal warning.
- Optional OTP.
- Optional manual review.
- Optional advance delivery charge.

**High Risk**
- Require advance delivery-charge payment before automatic booking.
- Optionally disable COD until paid.
- Optionally require full online prepayment.
- Allow authorized manual review.

**Blacklisted**
- Apply the merchant's configured restriction.
- Do not automatically book COD.
- Allow controlled manual review/override where permitted.

**New / Unknown**
- Use the merchant's first-order policy.
- Do not treat missing data as proof of fraud.

The merchant can configure thresholds, payment requirement, verification, restrictions and review rules.

## 49. Advance delivery-charge protection

When a customer's policy requires an advance delivery payment:

1. Calculate the delivery charge from a selected courier quote or clearly labelled applicable estimate.
2. Explain the requirement during checkout.
3. Request only the required advance delivery charge by default, not the entire product value.
4. Use an enabled and configured payment provider.
5. Verify payment through the provider's verified response or webhook.
6. Do not accept screenshots or unverified transaction IDs as proof.
7. Record delivery-charge payment separately.
8. Block automatic booking until payment is verified.
9. Calculate remaining COD correctly.
10. Save the payment state against the order and shipment.

Example:

- Product total: ৳1,500.
- Delivery charge: ৳100.
- Customer pays ৳100 advance delivery charge.
- Remaining COD: ৳1,500.

Do not collect the delivery charge a second time through the courier COD amount.

Allow the merchant to choose whether the payment is required before order confirmation or before booking.

Orders awaiting advance payment remain in an appropriate pending state and must not be dispatched.

## 50. Customer risk dashboard and privacy

Add a dedicated Customer Risk dashboard displaying:

- Risk category and score.
- Phone number.
- Total historical orders.
- Successful deliveries.
- Cancelled/returned parcels.
- Success and return rates.
- Courier source breakdown.
- SmartPOSBD response.
- Last check.
- Internal order history.
- Verified reports.
- Manual notes.
- Review history.

Add filters for high risk, blacklisted, repeat returns, new customers and successful delivery histories.

Protect all personal information with data minimization, tenant isolation, retention limits, permissions and audit logs.

Never expose one tenant's customer records to another tenant unless a legitimate third-party network explicitly authorizes that data sharing.

---

# PART 12 — CLICK-TO-CALL

## 51. Storefront customer-to-business calling

Add configurable click-to-call buttons in:

- Storefront header.
- Footer.
- Contact page.
- Support sections.
- Order confirmation page where appropriate.

Use each tenant's configured business/support number.

Clicking should open the device's native dialler with a correctly formatted `tel:` link.

## 52. Admin staff-to-customer calling

Add a **Call Customer** action in:

- Order list.
- Order detail.
- Customer profile.
- POS customer view where appropriate.

On click:

1. Show a small confirmation dialog.
2. Display the normalized phone number.
3. Show a Continue to Call action.
4. Open the device dialler using `tel:`.
5. Provide a copy-number fallback.

Never automatically call without an explicit user action.

Opening a dialler does not mean a call was completed.

Support international numbers and safe phone validation.

Optional integrated cloud/browser calling may be added later through real, authorized providers. Do not claim browser calls work without a connected telephony service.

---

# PART 13 — AI CONTENT AND IMAGE GENERATION STUDIO

## 53. Mandatory tenant AI Studio

Each tenant must have access to an AI-powered content and image generation area inside its own admin dashboard, subject to plan entitlements and available credits.

This feature must work for a business like BAZOOKA BAGZ and must also work for every other tenant using its own branding, catalogue and website content.

Create:

**Tenant Admin → AI Studio**

Suggested sections:

- AI Content Generator.
- AI Image Generator.
- Product Content Assistant.
- SEO Assistant.
- Blog and Article Generator.
- Website Page Content.
- Banner and Campaign Creator.
- Social Media Content.
- Email/SMS Copy Assistant.
- Brand Voice.
- Generated Asset Library.
- AI Credit Balance.
- Usage History.

## 54. AI website content generation

Allow authorized tenant users to generate and edit content for their own storefront.

Supported content includes:

- Homepage hero headlines and descriptions.
- Homepage section copy.
- About page content.
- Contact/support content.
- Product descriptions.
- Product titles.
- Product highlights.
- Product specifications.
- Category descriptions.
- Collection descriptions.
- SEO titles and meta descriptions.
- Blog articles.
- FAQs.
- Promotional banners and campaign text.
- Newsletter content.
- Social media captions.
- Marketing email copy.
- SMS messages.
- Customer win-back copy.
- Landing-page content.

Allow the user to choose:

- Content type.
- Language.
- Tone of voice.
- Length.
- Target customer.
- Keywords.
- Brand voice.
- Product/category context.
- Intended platform or placement.

AI should use the tenant's own catalogue, verified product data and brand settings as context, subject to permissions.

Avoid inventing product specifications, prices, stock availability, delivery promises, certifications or business facts.

Allow users to regenerate, edit, preview, save as draft and approve content.

**Never automatically publish generated content without an explicit user action or a separately approved workflow.**

## 55. AI image generation

Allow tenant users to generate original images for their own website and marketing.

Examples:

- Homepage hero images.
- Store banners.
- Promotional visuals.
- Campaign creatives.
- Social media images.
- Product background scenes.
- Collection visuals.
- Category artwork.
- Blog cover images.
- Product lifestyle images.
- Other marketing visuals.

Support appropriate image dimensions and aspect ratios for the target placement.

Where supported, allow users to create variations, regenerate, crop and prepare generated assets for different placements.

Generated image files must be stored using the existing media architecture, such as ImageKit by default or a configured supported alternative.

Keep generated assets tenant-isolated.

Store metadata such as generation request, model/provider, timestamp, credit cost, asset reference and actor.

Do not silently replace existing product photos or storefront assets.

Do not generate an image and publish it automatically without an explicit confirmation.

AI image generation must use a real configured image generation provider. Do not simulate generated images or display stock images as if AI created them.

## 56. AI brand context and permissions

Each tenant may configure:

- Brand voice.
- Brand description.
- Preferred language.
- Writing style.
- Target audience.
- Product context.
- Visual direction.
- Prohibited claims.
- Content guidelines.

AI must respect the current user's tenant role and permissions.

A marketing user must not gain access to restricted financial or administrative data merely because an AI tool is available.

All AI operations must be authorized server-side.

---

# PART 14 — AI CREDIT SYSTEM AND PURCHASES

## 57. Plan-based AI credit allowance

Each subscription plan must be able to include a configurable number of AI credits.

For example, Super Admin may configure monthly AI credits for Starter, Professional, Business and Enterprise plans.

Do not hardcode the example values.

Credits must be allocated to the correct tenant and subscription period.

Separate:

- Monthly included credits.
- Purchased credit packs.
- Promotional credits.
- Complimentary credits.
- Expired credits.
- Used credits.
- Reserved credits.

The tenant dashboard must clearly show its current available credit balance.

## 58. Different generation costs

Text and image generation have different provider costs. Design a configurable credit pricing system.

Super Admin must be able to configure credit charges for:

- Product description generation.
- Long-form article generation.
- SEO content generation.
- Page content.
- SMS/email copy.
- Image generation.
- Image variations.
- Other AI operations.

The cost may depend on model, output size, quality, resolution and provider.

Do not use a single arbitrary credit amount for all operations.

Allow platform operators to configure internal provider costs and tenant credit prices without changing application code.

## 59. Additional credit purchases

If a tenant uses all included credits, allow it to purchase additional credit packs.

Build:

**Tenant Admin → AI Studio → Buy Credits**

Support centrally configured packages such as small, medium and large credit packs, with configurable prices and currencies.

The purchase flow must:

1. Show the credit quantity.
2. Show the price and applicable tax.
3. Create a platform-level credit purchase order.
4. Process through an enabled platform payment provider.
5. Verify the payment using a valid server-side event/webhook or provider verification.
6. Credit the tenant's wallet only after verified payment.
7. Record the transaction and credit ledger.
8. Refresh the tenant balance.

Do not unlock purchased credits after a frontend redirect alone.

Do not accept a screenshot or unverified transaction ID as proof of payment.

Do not silently purchase credits on the tenant's behalf.

## 60. Credit ledger and safe usage accounting

Use a durable ledger with entries for:

- Monthly allocation.
- Credit purchase.
- Promotional allocation.
- Usage reservation.
- Successful usage.
- Failed generation refund.
- Expiration.
- Manual adjustment.
- Refund/reversal.

Implement atomic credit reservation before generation.

A safe workflow:

1. Validate permission and entitlement.
2. Estimate or determine expected credit use.
3. Reserve credits atomically.
4. Send request to the provider.
5. Record actual usage/cost.
6. Capture actual credits.
7. Release unused reserved credits.
8. Refund/restore appropriate credits for provider failures.

Prevent concurrent requests from spending the same balance twice.

Use idempotency for requests and payment events.

Do not allow negative balances or unlimited generation because of a race condition.

## 61. Credit usage dashboard

Show:

- Available credits.
- Monthly included allowance.
- Purchased credits.
- Used credits.
- Reserved credits.
- Expiring credits.
- Generation history.
- Text versus image usage.
- Per-user usage where applicable.
- Credit cost per task.
- Top generating features.

Allow Super Admin to:

- Set plan credit allowances.
- Configure model costs and tenant credit charges.
- Create credit packages.
- Add promotional credits.
- Review credit usage.
- See provider costs and revenue.
- Adjust credits with a mandatory reason.
- Set usage alerts and limits.

Never expose platform provider API keys to tenants.

## 62. AI provider architecture

Support a provider-independent AI adapter architecture for configured services such as:

- Anthropic.
- OpenAI.
- Google.
- Other approved text/image generation providers.

Preserve existing integrations where already implemented.

Platform-managed provider keys must remain server-side.

Optionally support tenant-owned API keys as a separate Bring Your Own Key mode, if it can be implemented securely.

Clearly separate platform-funded credits from tenant-owned API usage. Never charge platform credits when a tenant is using its own API key unless the commercial configuration explicitly says otherwise.

If a provider is unavailable, show a real failure state and do not charge for unsuccessful generation.

---

# PART 15 — ADVANCED TENANT MARKETING AUTOMATION

## 63. Mandatory automation builder

Every tenant must have its own marketing and workflow automation system.

Create:

**Tenant Admin → Marketing → Automations**

Customers must be able to:

1. Create automations manually using a workflow builder.
2. Ask AI to create an automation from a plain-language description.
3. Edit AI-created workflows before enabling them.
4. Test the automation.
5. Publish, pause, duplicate and archive it.
6. Monitor executions and results.

This must be a real executable workflow system, not a UI-only flowchart.

## 64. Manual visual workflow builder

Create a user-friendly workflow builder with:

- Trigger nodes.
- Conditions.
- Audience/segment filters.
- Delays and schedules.
- Actions.
- Branching.
- Exit conditions.
- Goals.
- Preview.
- Testing.
- Publish/pause controls.

Use a suitable existing library or the current project conventions. Do not introduce a large dependency without a reason.

Users should be able to see the path from trigger to action and understand how a customer progresses through the workflow.

## 65. AI-assisted automation creation

Add an **Ask AI to Build Automation** option.

The merchant should be able to describe the desired automation in ordinary language.

Example:

"Send an SMS to customers who have not purchased anything for 60 days. Ask how their previous purchase went and show them relevant new products."

AI should convert this into an editable workflow proposal with:

- Automation name.
- Trigger.
- Customer audience.
- Conditions.
- Delay.
- Message channel.
- Suggested message content.
- Product recommendation logic.
- Frequency limits.
- Stop conditions.
- Conversion goal.
- Required integrations.
- Estimated execution volume.

Show the proposed workflow visually.

The user must be able to edit and test it before publishing.

AI generation of workflow structure or campaign copy consumes the appropriate AI credits. Actual workflow execution should not consume AI credits unless an explicitly configured AI action runs during execution.

Do not publish an AI-generated automation automatically.

## 66. Automation triggers

Support suitable triggers, including:

**Customer activity**
- Customer created.
- First order.
- Order placed.
- Order confirmed.
- Order completed.
- Order delivered.
- Order cancelled.
- Return/refund.
- Abandoned cart.
- Wishlist item available.
- Customer birthday, when supplied and permitted.
- Customer segment changed.
- Customer has not purchased for a configured period.
- Customer becomes inactive.

**Product and inventory**
- Product created.
- Product back in stock.
- Low stock.
- Price changed.
- New collection published.
- Product launch.

**Payments and operations**
- Payment failed.
- Payment completed.
- Delivery status changed.
- Shipment delivered.
- Customer review submitted.

**Time-based**
- Specific date.
- Recurring schedule.
- Delay after an event.
- Inactivity period.
- Scheduled campaign.

Only expose triggers that the application can actually produce and process.

## 67. Example: 60-day customer win-back automation

Implement this as a first-class example and test case.

Workflow:

```text
Customer completes an order
          ↓
Wait until customer has had no new completed purchase
for 60 days
          ↓
Check customer consent and communication preferences
          ↓
Check customer has not opted out
          ↓
Check no recent purchase exists
          ↓
Check frequency cap and quiet hours
          ↓
Generate/select relevant new products
          ↓
Send SMS using connected tenant SMS provider
          ↓
Record message delivery/result
          ↓
Track customer click and later purchase
          ↓
Stop or continue according to workflow rules
```

Example SMS content:

"Hi {{customer.first_name}}, we hope you enjoyed your previous purchase! We have some new arrivals you might like. Explore our latest collection: {{store.collection_url}}"

The actual wording must be tenant-editable.

Product recommendations must use real available products from that tenant's catalogue. Never recommend deleted, unavailable or incorrectly priced products.

The tenant may configure the inactivity threshold, such as 30, 60, 90 or another appropriate number of days.

Do not send a message on every scheduler run. Execute the workflow once per eligible event/customer unless the merchant explicitly configures a repeating campaign.

## 68. Automation actions

Support actions based on configured integrations:

- Send SMS.
- Send email.
- Send approved WhatsApp template messages.
- Add customer tag.
- Remove customer tag.
- Add customer to segment.
- Remove customer from segment.
- Issue coupon.
- Send discount code.
- Notify staff.
- Create follow-up task.
- Update a permitted customer field.
- Recommend products.
- Wait/delay.
- Branch based on conditions.
- Exit workflow.
- Call an approved internal action.
- Run an AI step, when explicitly enabled and credited.

Only offer WhatsApp sending through a legitimate connected provider and permitted messaging method. Do not automate personal WhatsApp accounts or violate provider restrictions.

SMS, email and WhatsApp service charges are separate from AI credits.

## 69. Automation conditions and segmentation

Allow conditions based on:

- Last order date.
- Days since last purchase.
- Lifetime spend.
- Number of orders.
- Average order value.
- Previous product/category purchased.
- Customer tags.
- Location.
- Customer group.
- Order status.
- Preferred channel.
- Consent status.
- Customer activity.
- Available product recommendations.
- Customer risk status where appropriate and authorized.

Support AND/OR conditions and simple branching.

## 70. Automation delivery safety

This is mandatory.

Implement:

- Customer consent and channel preferences.
- Unsubscribe/opt-out handling.
- Do-not-contact status.
- Frequency caps.
- Quiet hours and timezone-aware scheduling.
- Provider rate limits.
- Duplicate-run prevention.
- Idempotency.
- Safe retry policies.
- Failed delivery records.
- Message templates.
- Preview.
- Test mode.
- Test recipient controls.
- Approval before publishing.
- Pause/stop controls.
- Audit history.
- Customer-level send history.

Recheck consent and eligibility immediately before sending, not only when the workflow is first evaluated.

If the customer opts out after entering a workflow, prevent subsequent messages through that channel.

Do not send marketing communication to users without the required consent or lawful basis.

Respect applicable local messaging and privacy requirements. Do not assume all countries permit the same marketing communication rules.

## 71. Automation analytics

Each tenant must see:

- Active automations.
- Paused automations.
- Total executions.
- Eligible customers.
- Messages attempted.
- Messages delivered.
- Failed messages.
- Clicks where trackable.
- Orders attributed.
- Revenue attributed where supported.
- Conversion rate.
- Unsubscribe rate.
- Last execution.
- Next scheduled run.

Support execution logs and a workflow timeline.

Allow merchants to inspect a failed execution without exposing secrets.

## 72. Automation entitlements

Tie automation features to plan entitlements.

Possible limits:

- Number of active workflows.
- Monthly workflow executions.
- Enabled channels.
- Advanced branching.
- AI workflow generation.
- AI action nodes.
- Campaign analytics.
- Advanced customer segmentation.

Do not silently disable a tenant's existing workflows after a downgrade. Apply agreed limits safely, preserve definitions and data, and block new workflows or execution above limits according to the configured policy.

---

# PART 16 — UNIVERSAL PROVIDER AND INTEGRATION ARCHITECTURE

## 73. Provider adapters

Keep providers behind typed interfaces.

| Capability | Interface | Possible providers |
|---|---|---|
| Media | `MediaProvider` | ImageKit, Supabase Storage, Cloudinary, S3 |
| Email | `EmailProvider` | SMTP, Resend |
| SMS | `SmsProvider` | Approved Bangladesh SMS providers, Twilio |
| Payments | `PaymentProvider` | Stripe, SSLCommerz, approved manual methods |
| Courier | `CourierProvider` | Pathao, Steadfast, RedX and other supported providers |
| Fraud | `FraudCheckProvider` | SmartPOSBD and additional approved providers |
| Tracking | `TrackingDestination` | GA4, Meta, TikTok, custom webhook |
| AI text | `AiTextProvider` | Anthropic, OpenAI, Google |
| AI image | `AiImageProvider` | Configured approved image models/providers |
| Telephony | `TelephonyProvider` | Optional approved calling services |

Do not claim a provider is connected until a real connection test succeeds.

For each integration track:

- Configured status.
- Connection status.
- Capability status.
- Last test.
- Last error.
- Usage where available.
- Credential reference.
- Tenant ownership.
- Required subscription entitlement.

Distinguish between credentials saved and a connection actually tested successfully.

## 74. Integration security

All provider credentials must be tenant-isolated and encrypted according to the existing secret architecture.

- Keep credentials server-side.
- Do not return secrets to the browser.
- Do not log credentials.
- Use signed webhooks where supported.
- Validate provider responses.
- Apply rate limits.
- Audit connection changes.
- Support revocation and rotation.

Never charge a tenant for an external integration without disclosure and the merchant's approval.

---

# PART 17 — SUPPORT, TUTORIALS, CMS AND ANALYTICS

## 75. Customer support

Build:

- Public help centre.
- Searchable guides.
- FAQs.
- Support tickets.
- Ticket categories.
- Attachments.
- Conversation history.
- Ticket status.
- Assigned support staff.
- Internal notes.
- Escalations.
- Resolution.

Tenant users see only their own tickets. Platform staff require appropriate platform permissions.

Do not advertise unapproved response-time or 24/7 support guarantees.

## 76. Tutorial library

Build tutorial sections for:

- Getting started.
- Products.
- Barcode scanning.
- Inventory.
- Warehouses.
- Orders.
- B2B.
- Branding.
- Integrations.
- Courier setup.
- Fraud prevention.
- AI Studio.
- AI credits.
- Marketing automation.
- Reports.
- Staff.
- Subscription.

Use actual configured video assets and never invent working video URLs.

## 77. CMS

Create a central platform CMS for:

- Homepage.
- Product and feature pages.
- Industry solutions.
- Pricing.
- Plans.
- Add-ons.
- Templates.
- Integrations.
- Testimonials.
- Customer stories.
- Team.
- Blog.
- Guides.
- Tutorials.
- Webinars.
- FAQs.
- Legal pages.
- Contact.
- Changelog.
- Help centre.

Support draft, preview, publish, revision history and permissions.

Public pricing and checkout must use the same authoritative plan information.

## 78. Analytics and tracking

Support:

- Events.
- Conversion funnels.
- Attribution.
- Tracking destinations.
- Data quality.
- Consent and privacy.
- Pixels.
- Campaign performance.
- Automation performance.
- AI usage.
- Courier/shipping performance.
- Fraud prevention outcomes.

Tracking must not block checkout.

If IP data is used for analytics, distinguish salted hashing/pseudonymization from true anonymization.

---

# PART 18 — DATABASE AND API ARCHITECTURE UPDATES

## 79. Tenant database

Inspect the current schema before introducing new tables. Reuse correct existing structures and avoid duplication.

The tenant database should support the appropriate existing and new entities, including:

**Commerce**
- Products.
- Variants.
- Categories.
- Customers.
- Orders.
- Payments.
- Inventory.
- Warehouses.
- Stock movements.
- Invoices and documents.
- POS.
- B2B entities.

**Courier**
- Courier connections.
- Credential references.
- Capabilities.
- Quote snapshots.
- Shipments.
- Tracking events.
- Webhook events.
- COD reconciliation.

**Fraud**
- Fraud provider connection references.
- Fraud check history.
- Customer risk profiles.
- Risk evidence.
- Risk decisions.
- Merchant reports.
- Risk overrides.
- Advance delivery payments.
- Risk policy settings.

**AI**
- AI generation requests.
- Text generation history.
- Image generation metadata.
- Generated asset references.
- Brand context.
- Tenant AI preferences.
- AI activity history.

**Automation**
- Workflow definitions.
- Workflow versions.
- Triggers.
- Conditions.
- Actions.
- Published versions.
- Execution records.
- Execution events.
- Scheduled jobs or durable job references.
- Message delivery records.
- Automation attribution.

**Settings and security**
- Integrations.
- Store settings.
- Staff and roles.
- Permissions.
- Audit records.
- Customer communication preferences.

Do not store all tenant commerce data in the central control plane.

## 80. Central control plane

The central control plane should store the information required for:

- Tenant registry.
- Customer email identity.
- Plan and subscription records.
- Entitlements.
- Tenant project assignment.
- Secure secret references.
- Provisioning status.
- Initial staff invitation metadata.
- AI credit wallet and ledger.
- AI plan allocations.
- Credit package purchase orders.
- Provider/model configuration.
- Usage and financial metering.
- Platform support and audit.

Keep detailed customer order, customer risk and tenant automation data in the tenant project, with only minimal platform-level usage summaries where needed.

## 81. API and service design

Use appropriate service boundaries for:

- Tenant resolution.
- Provisioning.
- Subscription and entitlements.
- Staff invitations.
- Commerce.
- Pricing.
- Inventory.
- Courier.
- Fraud.
- Delivery-charge payment.
- AI generation.
- Credit accounting.
- Automation.
- Messaging.
- Media.
- CMS.
- Analytics.

Use server-side authorization, schema validation, idempotency and explicit error contracts.

Do not expose provider secrets or tenant database connection credentials in API responses.

---

# PART 19 — SUBSCRIPTION AND USAGE LIMITS FOR NEW FEATURES

## 82. New feature entitlements

Extend central plan definitions to include configurable limits for:

**AI**
- Monthly AI credits.
- AI text generation.
- AI image generation.
- Maximum generation quality/resolution, where relevant.
- Tenant-owned provider keys, if supported.
- Additional credit purchases.

**Automation**
- Number of active automations.
- Monthly workflow executions.
- SMS/email/WhatsApp channels.
- Advanced workflow conditions.
- AI-assisted automation builder.
- AI action steps.

**Courier**
- Connected courier accounts.
- Automatic quote comparison.
- Automatic shipment booking.
- Tracking synchronization.
- COD reconciliation.

**Fraud**
- SmartPOSBD connection.
- Other fraud provider connections.
- Internal customer-risk tools.
- Advanced risk policies.
- Usage allowances where the platform itself imposes limits.

**Calling**
- Basic `tel:` click-to-call must be available according to product rules.
- Integrated cloud calling can be a separate entitlement if introduced.

The Super Admin controls actual values.

The customer's third-party provider fees are always distinct from Incodet subscription charges.

---

# PART 20 — SECURITY, PRIVACY AND PRODUCTION SAFETY

## 83. Security requirements

- Separate platform and tenant authentication.
- Resolve tenant projects server-side.
- Use request-scoped Supabase clients.
- Enforce RLS.
- Enforce permissions server-side.
- Enforce entitlements server-side.
- Keep secrets outside browser code.
- Secure AI provider keys.
- Secure courier and fraud API keys.
- Verify payment webhooks.
- Verify courier webhooks.
- Apply idempotency.
- Prevent webhook replay.
- Validate uploads.
- Use signed URLs for private files.
- Prevent cross-tenant cache leaks.
- Apply rate limits.
- Audit sensitive actions.
- Protect customer personal information.
- Use purpose limitation and retention rules for fraud data.
- Prevent unauthorized automation messaging.
- Require verified credits before AI generation.
- Prevent concurrent credit overspending.

## 84. Production protection

Without explicit approval, do not:

- Modify production data.
- Change production settings.
- Replace production environment variables.
- Create billable Supabase projects.
- Connect real customer Supabase credentials.
- Apply production migrations.
- Create live customer accounts.
- Send real owner/staff invitations.
- Place real courier shipments.
- Query real customers' fraud records.
- Charge real payment methods.
- Buy AI credits.
- Send real marketing SMS, email or WhatsApp messages.
- Delete customer information.
- Change DNS.
- Deploy.

Use development, staging, mock and official sandbox environments.

Every potentially destructive, externally billable or customer-impacting operation requires explicit approval.

---

# PART 21 — TESTING AND ACCEPTANCE CRITERIA

## 85. Testing standards

Inspect `package.json` and use the existing commands for:

- Typecheck.
- Lint.
- Formatting.
- Unit tests.
- Integration tests.
- RLS tests.
- End-to-end tests.
- Production build.

Do not invent commands without checking the repository.

Never weaken tests just to make a build pass.

## 86. Tenant provisioning tests

Test:

- Manual tenant creation.
- Duplicate tenant email.
- Duplicate project assignment.
- Missing Supabase credentials.
- Invalid project credentials.
- Wrong project identity.
- Existing schema conflicts.
- Migration preview.
- Approved migration application.
- Provisioning retries.
- Idempotency.
- Partial failure and resume.
- Auth setup.
- Owner invitations.
- Multiple staff invitations.
- Staff-seat enforcement.
- Initial role configuration.
- Cross-tenant isolation.

Use disposable test projects or controlled mocks. Never run destructive tests against customer production databases.

## 87. AI credit tests

Test:

- Monthly plan credit allocation.
- Additional credit purchase.
- Verified payment before wallet crediting.
- Invalid payment webhook.
- Concurrent generation requests.
- Credit reservation.
- Credit capture.
- Failed generation refund.
- Provider timeout.
- Insufficient credits.
- Image and text credit costs.
- Usage history.
- Tenant isolation.
- Super Admin manual credit adjustment.
- Expiration and rollover policies.

## 88. AI generation tests

Test:

- Content generation.
- Image generation using supported provider mocks/sandbox.
- Provider unavailable.
- Provider authentication failure.
- Invalid generation output.
- Save as draft.
- User approval before publish.
- Tenant context isolation.
- Permission enforcement.
- Generated asset storage.
- Credit accounting.

Do not claim image generation works if only a mock placeholder exists.

## 89. Automation tests

Test:

- Manual workflow creation.
- AI workflow proposal.
- AI workflow editing.
- Publish approval.
- Scheduled trigger.
- 60-day inactivity trigger.
- New purchase before trigger execution.
- Opt-out handling.
- Quiet hours.
- Frequency cap.
- Duplicate execution prevention.
- Multiple scheduler runs.
- SMS delivery failure.
- Email delivery failure.
- Unsubscribe during an active workflow.
- Workflow pause and resume.
- Customer segmentation.
- Product recommendation validity.
- Attribution.
- Tenant isolation.
- Entitlement limits.

Use test channels and fake customers. No real marketing messages without approval.

## 90. Courier and fraud tests

**Courier**
- Multiple connected providers.
- Invalid credentials.
- Cheapest eligible quote.
- Missing live quotation capability.
- Rate-limit handling.
- Price changes.
- Shipment booking.
- Duplicate booking prevention.
- Cancellation.
- Tracking webhooks.
- Duplicate/replayed events.
- COD reconciliation.

**SmartPOSBD and fraud**
- Valid API key.
- Invalid API key.
- Customer with successful delivery history.
- Customer with high return history.
- New customer.
- Unknown response.
- API quota exhausted.
- 60-request-per-minute rate limit.
- Provider unavailable.
- Conflicting evidence.
- High-risk advance delivery payment.
- Unpaid payment blocks booking.
- Verified payment enables booking.
- Delivery fee is not collected twice.
- Manual override audit.
- Tenant data isolation.

## 91. Phone action tests

Test:

- Correct storefront business `tel:` link.
- Admin call action.
- Confirmation dialog.
- International phone numbers.
- Invalid phone numbers.
- Copy-number fallback.
- Appropriate role permissions.

## 92. Regression tests

Test existing storefront, cart, checkout, order, POS, B2B, inventory, authentication and dashboard behavior after every significant change.

---

# PART 22 — DOCUMENTATION MANAGEMENT: MANDATORY

## 93. Documentation is part of development

Documentation must be maintained alongside the source code.

Do not only update code.

Do not only update documentation.

Discover existing documents before creating new ones.

Do not create duplicates. Update existing useful documents in place. Preserve historical context.

### Required root documentation

**`CLAUDE.md`**

Maintain concise permanent developer instructions covering:

- Project identity.
- Existing project preservation.
- Technology stack.
- Source-of-truth rules.
- Reference locations.
- Control-plane/tenant separation.
- Customer Supabase connection.
- Provisioning and onboarding.
- Security and credentials.
- Subscriptions and entitlements.
- AI credit system.
- Automation system.
- Courier and fraud integrations.
- Authentication.
- Roles and permissions.
- Design system.
- Coding standards.
- Testing.
- Production protection.
- Documentation maintenance.

**`PRODUCT.md`**

Maintain the complete functional product requirements, including:

- Product vision.
- Business model.
- Public website.
- Plans and signup.
- Tenant onboarding.
- Super Admin.
- Supabase connection.
- Tenant storefront.
- Admin.
- POS.
- B2B.
- Inventory.
- Orders.
- Courier automation.
- Fraud prevention.
- Click-to-call.
- AI content generation.
- AI image generation.
- AI credits and credit purchases.
- Marketing automation.
- Subscription entitlements.
- Support.
- Tutorials.
- CMS.
- Analytics.
- Acceptance criteria.

**`README.md`**

Include:

- Product overview.
- Actual technology stack.
- Prerequisites.
- Local setup.
- Installation.
- Development commands.
- Testing commands.
- Project structure.
- Environment configuration links.
- Documentation navigation.
- Architecture overview.
- Security warnings.

Never include real credentials or production secret values.

### Required `docs/` documentation

Use the existing paths if they differ. Do not create duplicates.

**`docs/ARCHITECTURE.md`**

Document:

- Current and planned architecture.
- Control plane and tenant projects.
- Customer-supplied Supabase connection.
- Manual and public onboarding.
- Provisioning.
- Migrations.
- Auth and Storage.
- Tenant routing and session isolation.
- Subscriptions and entitlements.
- Staff and roles.
- AI provider architecture.
- AI credits.
- Workflow automation.
- Courier provider adapters.
- SmartPOSBD integration.
- Fraud decision engine.
- Payment and delivery-charge protection.
- Commerce.
- POS.
- B2B.
- Support.
- CMS.
- Background jobs.
- Security and data lifecycle.

Separate actual implementation from planned architecture and proposed changes.

**`docs/BUILD_PLAN.md`**

Maintain a dependency-aware roadmap. Each phase must include:

1. Objective.
2. Existing functionality to reuse.
3. Prerequisites.
4. Frontend.
5. Backend.
6. Database.
7. Security.
8. Tests.
9. Acceptance criteria.
10. Documentation updates.

Adjust the phase order based on verified implementation. Never redo completed work.

**`docs/DECISIONS.md`**

Record significant architecture decisions with:

- ID.
- Title.
- Context.
- Options.
- Selected decision.
- Reason.
- Alternatives.
- Security and cost impact.
- Consequences.
- Status.
- Date.

Distinguish approved decisions, proposals, unresolved questions and rejected alternatives.

**`docs/PROGRESS.md`**

For each major feature record:

- Status.
- Actual functionality completed.
- Files changed.
- Database changes.
- Tests executed.
- Test results.
- Known issues.
- Remaining work.
- Next action.

**`docs/ENVIRONMENT.md`**

Document every actual environment variable:

- Exact variable name.
- Purpose.
- Server-only or public.
- Environment.
- Required/optional.
- Configuration location.

Organize by Supabase, secrets, payments, email, SMS, courier, fraud, storage, AI, automation, monitoring, background jobs and domains.

Never invent variable names without marking them proposed. Never place secret values in documentation.

**`docs/REFERENCE_INVENTORY.md`**

Record reference paths, file type, purpose, related feature, source, inspection status and integration notes.

**`docs/REPOSITORY_AUDIT.md`**

Record actual repository structure, dependencies, routes, components, data services, database, integrations, tests, security findings, missing requirements and areas to preserve.

### Additional technical documentation

Create only when necessary and do not create empty documents:

- `docs/DATABASE.md`
- `docs/API.md`
- `docs/SECURITY.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`
- `docs/OPERATIONS.md`
- `docs/AI_CREDITS.md`
- `docs/AUTOMATIONS.md`
- `docs/INTEGRATIONS.md`

### Documentation update rules

Whenever database changes occur, update relevant database, architecture, security and progress documentation.

Whenever APIs or Server Actions change, update API, architecture, testing and progress documentation.

Whenever environment variables change, update environment and deployment documentation.

Whenever features change, update product, build plan and decisions.

Whenever security changes, update security, architecture and testing.

Whenever a phase is completed, update progress, build plan and relevant technical documentation.

**Code changes and relevant documentation changes must be part of the same logical implementation task.**

At the end of each major phase, verify all relevant documents against the actual source code.

Do not mark a phase complete if its required documentation is outdated.

---

# PART 23 — IMPLEMENTATION PRIORITY

## 94. Dependency-aware implementation roadmap

Inspect existing functionality first. Reorder these phases according to real project dependencies and completed work.

Do not rebuild a completed feature.

**Phase 1 — Repository audit and preservation**

- Audit source code.
- Audit routes and UI.
- Audit database.
- Audit integrations.
- Audit documentation.
- Establish quality baseline.
- Update progress and build plan.

**Phase 2 — SaaS architecture and security**

- Validate control plane.
- Validate tenant data plane.
- Verify tenant isolation.
- Validate secret management.
- Review authentication and authorization.

**Phase 3 — Super Admin manual onboarding**

- Customer/tenant lookup by email.
- Manual tenant creation.
- Secure customer Supabase connection.
- Initial staff setup.
- Roles and permissions.
- Subscription selection.
- Provisioning.
- Owner and staff invitations.

**Phase 4 — Customer Supabase provisioning**

- Project validation.
- Schema inspection.
- Migration preview.
- Approved migration execution.
- Auth configuration.
- Storage configuration.
- RLS.
- Role initialization.
- Health checks.

**Phase 5 — Subscription and entitlements**

- Plan catalogue.
- Subscription lifecycle.
- Payments.
- Seat limits.
- Feature entitlements.
- AI allowances.
- Usage metering.

**Phase 6 — Public website and customer journey**

- Marketing website.
- Product/features pages.
- Pricing.
- Signup.
- Checkout.
- Self-service onboarding.

**Phase 7 — Existing tenant commerce completion**

- Storefront.
- Product catalogue.
- Cart and checkout.
- Orders.
- Inventory.
- Customers.
- POS.
- B2B.

**Phase 8 — Courier and shipment management**

- Provider registry.
- Merchant connections.
- Quote comparison.
- Cheapest-courier rules.
- Automatic booking.
- Tracking.
- COD reconciliation.

**Phase 9 — SmartPOSBD and customer risk**

- SmartPOSBD API.
- Tenant-specific keys.
- Quota management.
- Internal risk engine.
- Checkout policies.
- Advance delivery-charge protection.
- Customer risk dashboard.

**Phase 10 — AI Studio and AI credits**

- AI provider configuration.
- Tenant content generation.
- Image generation.
- Brand context.
- Credit wallet.
- Usage ledger.
- Credit purchases.
- Admin usage and cost monitoring.

**Phase 11 — Marketing automation**

- Workflow builder.
- Triggers.
- Conditions.
- Actions.
- AI-assisted creation.
- SMS/email/WhatsApp integrations.
- 60-day win-back example.
- Consent and delivery protection.
- Analytics.

**Phase 12 — Click-to-call**

- Storefront call links.
- Admin customer-call action.
- International phone validation.
- Copy fallback.

**Phase 13 — Remaining platform modules**

- Support.
- Tutorials.
- CMS.
- Analytics.
- Campaigns.
- Domains.
- Additional integrations.

**Phase 14 — Final security and release readiness**

- Tenant-isolation tests.
- Security audit.
- Performance.
- Accessibility.
- Regression tests.
- Documentation verification.
- Deployment readiness.

---

# PART 24 — DELIVERY AND FINAL REPORTING RULES

## 95. Incremental implementation

For each requirement, choose:

- Preserve existing implementation.
- Extend existing implementation.
- Repair existing implementation.
- Integrate existing backend.
- Create a missing implementation.
- Defer with a documented reason.

Implement dependency-ready work one phase at a time.

Do not produce an unreviewable giant code change.

After each significant phase, run relevant tests and update documentation.

## 96. Final verification

At the end of every substantial stage:

1. Check Git status.
2. List changed source files.
3. List changed migrations.
4. Identify changed environment requirements.
5. Review modified documentation.
6. Verify Markdown links.
7. Compare documentation against implementation.
8. Check feature status accuracy.
9. Check reference paths.
10. Run relevant tests.
11. Verify tenant isolation.
12. Verify security and production safeguards.

## 97. Final report

Provide:

### Existing project
- What was already working.
- What was preserved.
- What was extended.
- What was repaired.

### Implementation
- Features implemented.
- Backend integrations.
- UI changes.
- Database migrations.
- API changes.
- Super Admin onboarding.
- Supabase connection and provisioning.
- Subscription changes.
- AI and credit functionality.
- Automation functionality.
- Courier and fraud functionality.

### Documentation
List documents read, created, updated, unchanged and requiring future work.

Explain why any relevant document was not modified.

### Testing
- Exact commands executed.
- Test results.
- Build result.
- Remaining failures.
- Tests not executed.

### Outstanding work
- Incomplete features.
- External provider blockers.
- Missing credentials.
- Security risks.
- Decisions requiring approval.
- Recommended next phase.

Never claim a feature is complete unless the source code, tests and actual behavior support that statement.

Never claim documentation was saved unless it was actually saved.

Never claim tests passed unless they were executed successfully.

---

# FINAL PRODUCT ACCEPTANCE OBJECTIVE

Continue my existing application and turn it into:

**Incodet Ultimate Storefront — a complete, universal, secure, multi-tenant commerce SaaS platform with AI-powered content creation, image generation, customer marketing automation, courier automation and fraud prevention.**

A tenant customer must be able to:

1. Visit the Incodet public website.
2. Understand the product and explore real feature previews.
3. Select a plan.
4. Register and purchase or start an eligible trial.
5. Supply their own Supabase project securely.
6. Have the database inspected and initialized through an approved process.
7. Receive owner and staff invitations.
8. Set their own passwords.
9. Log into their isolated business dashboard.
10. Configure their business, brand and storefront.
11. Manage products, stock, warehouses, customers and orders.
12. Manage employees, roles and permissions.
13. Connect their own courier merchant accounts.
14. Compare available courier prices.
15. Automatically book eligible confirmed orders through the selected cheapest provider.
16. View shipment tracking and COD reconciliation.
17. Screen customer delivery history through SmartPOSBD and available internal evidence.
18. Apply advance delivery-charge protection to orders covered by their risk policies.
19. Use AI to generate storefront content and images.
20. Receive a limited plan-based AI credit allowance.
21. Buy additional AI credits when needed.
22. Create marketing automations manually.
23. Ask AI to design and explain an editable automation.
24. Send eligible win-back campaigns, including a 60-day no-purchase workflow.
25. Monitor workflow results and customer responses.
26. Use click-to-call for customer/business phone numbers.
27. Upgrade their subscription and access additional features after verified payment.

I, as Super Admin, must be able to:

1. Manage platform customers and tenants.
2. Find customers using their real tenant email address.
3. Manually create a new tenant.
4. Securely enter and connect the tenant's own Supabase project details.
5. Inspect and initialize the tenant database.
6. Configure Auth, Storage, RLS and schema migrations.
7. Configure the initial actual tenant employees, roles and permissions.
8. Issue individual owner and staff invitations.
9. Assign and manage subscription plans.
10. Configure tenant entitlements and staff-seat limits.
11. Configure AI providers, models and credit pricing.
12. Allocate monthly AI credits through plans.
13. Sell additional AI credit packages.
14. Monitor AI cost, usage and credit revenue.
15. Manage courier and fraud provider integrations.
16. Monitor tenant provisioning and project health.
17. Manage the public website CMS, pricing, tutorials and support.
18. Monitor platform usage, operations and audit records.

**CRITICAL FINAL RULE**

Preserve the existing application, extend it incrementally and maintain all relevant project documentation alongside the source code.

Do not leave outdated architecture documents, inaccurate progress reports, undocumented database changes, fake integrations, unverified payments, unsafe cross-tenant access or unfinished UI-only features marked as complete.

Start by inspecting the existing repository and reporting its actual state. Then continue implementation in controlled, secure, dependency-aware and tested phases.

**Do not stop after producing a plan. After the initial audit, begin the next safe and clearly defined implementation task.**