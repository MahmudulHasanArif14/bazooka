\#**&#x20;Sellora — E-commerce Platform Blueprint**



\> Reverse-engineered feature map of \`sellora-support-kori.vercel.app\` (storefront + admin + in-app manual), captured 6 Nov 2026.

\> Purpose: reference spec for building a custom e-commerce site. Everything below is written in my own words from what the site and its built-in documentation show.



**---**



\##**&#x20;1. Tech Stack & Architecture**



\| Layer         | Choice                                                                                                   |

\| ------------- | -------------------------------------------------------------------------------------------------------- |

\| Framework     | \*\***Next.js 16 + React 19**\*\*, single app (storefront + admin + API in one deployment)                       |

\| Runtime       | Node.js ≥ 20, npm (lockfile, \`npm ci\` in CI)                                                             |

\| Database      | \*\***MongoDB via Mongoose**\*\* — no migrations; collections/indexes created on first use                       |

\| Auth          | \*\***NextAuth**\*\* — email/password + Google OAuth (separate methods, not linkable)                            |

\| Styling       | Tailwind + semantic CSS variables (\`bg-card\`, \`text-muted-foreground\`, \`bg-primary\`), one theme registry |

\| Media         | Cloudinary (signed uploads, CDN)                                                                         |

\| Email         | SMTP (Gmail preset or custom)                                                                            |

\| Payments      | Stripe Checkout, SSLCommerz, manual wallets/bank transfer, Cash on Delivery                              |

\| Rate limiting | Upstash Redis                                                                                            |

\| Push          | Web Push (VAPID)                                                                                         |

\| SMS           | Twilio-compatible (fallback to email if not configured)                                                  |

\| CDN purge     | Cloudflare API (optional)                                                                                |



\###**&#x20;Folder structure**



\`\`\`

app/

  (admin)/admin-dashboard/...   # admin screens (route group)

  (public)/...                  # storefront

  api/...                       # all route handlers

lib/

  models/      # Mongoose schemas

  services/    # data access

  authz/permissions.ts   # permission registry

  admin/navigation.ts    # ADMIN_NAV (each entry tied to a permission)

  orders/order-status.ts # pure state machine (canFulfil etc.)

  docs/        # in-app manual written as data (+ tests)

components/    # split same way as routes

scripts/       # set-admin.ts, seeders, migrate:rbac

docs/openapi.yaml   # generated from routes, served at /api-docs

\`\`\`



\###**&#x20;Design principles worth copying**



\- \*\***Business rules in pure modules**\*\* (pricing, promotions, order/payment state machines, stock, permissions, POS) → unit-tested with Node test runner, no DB/React.

\- \*\***Route handler = validate + delegate**\*\* to services; never enforce rules in components.

\- \*\***Every new admin screen**\*\*: add permission key → page guarded server-side with \`can()\` → nav entry with permission → API route with \`requirePermission\` → manual article.

\- \*\***Snapshot on write**\*\*: orders copy line prices, currency, tax rate, seller details at placement; invoices freeze at issuance.

\- \*\***Append-only ledgers**\*\*: StockMovement, GiftCardTransaction, LoyaltyTransaction, order timeline (each with actor + reason).



**---**



\##**&#x20;2. API Conventions**



\- All routes under \`app/api\`, uniform JSON envelope:

  - success → \`{ success: true, message, data }\`

  - failure → \`{ success: false, message, errors? }\`

\- Status codes: \*\***401**\*\* not signed in · \*\***403**\*\* missing permission (message names it) · \*\***409**\*\* business rule refused (illegal transition, already paid).

\- Admin auth = session cookie only (no API keys/PATs).

\- Cron routes use shared secret (\`Authorization: Bearer \<CRON_SECRET>\` or \`x-cron-secret\`).

\- OpenAPI spec auto-generated; \`/api-docs\` gated behind \`admin.access\` outside dev.



Key endpoints seen:

\| Method | Path | Purpose |

\|---|---|---|

\| GET | \`/api/admin/products\` | list/filter/sort/paginate |

\| POST / PUT | \`/api/admin/products\`, \`/api/admin/products/[id]\` | create / update (full schema validation) |

\| GET | \`/api/admin/orders?status=&page=&limit=\` | orders + facet counts |

\| PATCH | \`/api/admin/orders/[id]\` | status/shipment changes (state machine enforced) |

\| POST | \`/api/admin/campaigns\` | coupons |

\| POST | \`/api/settings\` | settings document (theme id validated against registry) |

\| POST | \`/api/payments/stripe/checkout\` | open Stripe session (order id + confirmation token) |

\| POST | \`/api/payments/stripe/webhook\` | signature-verified on raw body |

\| GET | \`/api/payments/stripe/callback\` | browser return; idempotent with webhook |

\| — | SSLCommerz IPN endpoint | async settlement |

\| POST | \`/api/cron/loyalty\` | daily — birthday/anniversary rewards |

\| POST | \`/api/cron/marketing\` | hourly — automations, abandoned cart, broadcasts |

\| POST | \`/api/admin/tracking/dispatch\` | drain tracking event queue (\`TRACKING_CRON_SECRET\`) |

\| — | revalidation endpoint | cache revalidate (+ optional Cloudflare purge) |



**---**



\##**&#x20;3. Data Model (MongoDB collections)**



\| Model                                                    | Key contents                                                                                                                                                                                                                                                                                     |

\| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |

\| \*\***User**\*\*                                                 | Shoppers and staff in one collection; role reference separates them; status (active/inactive/banned); customer group                                                                                                                                                                             |

\| \*\***Role**\*\*                                                 | name, description, status, explicit grants \*\***and revocations**\*\* of permission keys; Admin role always holds everything                                                                                                                                                                            |

\| \*\***Product**\*\*                                              | name, handle/slug, rich description, images (first = primary), category, price, compare-at price, SKU, barcode, track-quantity flag, stock, options/variants (each with own price/SKU/barcode/stock), status, customer-group tier prices, cached rating aggregates, attributes (origin, weight…) |

\| \*\***Category / Department**\*\*                                | tree for nav + filters; category attributes; sort order                                                                                                                                                                                                                                          |

\| \*\***Bundle**\*\*                                               | component products + bundle price                                                                                                                                                                                                                                                                |

\| \*\***Order**\*\*                                                | lines, addresses, totals, currency, tax rate, discount, \`orderStatus\`, \`paymentStatus\`, \`deliveryStatus\`, payment details (method, TrxID, gateway refs), shipment reference, timeline \`[ {event, actor, at} ]\`                                                                                   |

\| \*\***StockMovement**\*\*                                        | append-only: product, delta, reason, actor, timestamp                                                                                                                                                                                                                                            |

\| \*\***Campaign (coupon)**\*\*                                    | code, % or fixed, scope, min purchase, cap, validity window, total + per-customer usage limits, used count                                                                                                                                                                                       |

\| \*\***Promotion / FreeGiftRule / BuyXGetYRule**\*\*              | automatic discounts & gift rules (no code)                                                                                                                                                                                                                                                       |

\| \*\***GiftCard / GiftCardTransaction**\*\*                       | balance + ledger                                                                                                                                                                                                                                                                                 |

\| \*\***LoyaltyProgram / LoyaltyAccount / LoyaltyTransaction**\*\* | earn/redeem rules, balances, movements                                                                                                                                                                                                                                                           |

\| \*\***IssuedDocument / DocumentTemplate / DocumentSettings**\*\* | invoices, credit notes, packing slips, delivery notes; templates; numbering                                                                                                                                                                                                                      |

\| \*\***Event / EventDelivery / TrackingDestination**\*\*          | analytics events, delivery attempts, destinations (encrypted creds)                                                                                                                                                                                                                              |

\| \*\***Settings**\*\* (single doc)                                | store identity, branding, locale/currency/timezone, theme, checkout rules, payments, tax, shipping methods, SEO, injected scripts, integrations (encrypted)                                                                                                                                      |

\| Also                                                     | AbandonedCart, Wishlist, Review, Newsletter subscribers, Contact messages, Blog posts, homepage sections, POS register sessions, held carts, audit/access logs, push subscriptions, price-drop alerts                                                                                            |



**---**



\##**&#x20;4. Storefront (public) Features**



\###**&#x20;Global layout**



\- \*\***Topbar**\*\* announcement strip (admin-editable, e.g. free-delivery threshold).

\- Header: logo, phone & email, category mega-menu ("Shop categories" with left/right scroll), \*\***search**\*\*, track-order link, \*\***light/dark toggle**\*\*, wishlist icon, cart icon with count, mobile menu.

\- Footer: link columns (Contact, FAQs, Delivery, Returns, All Products, Blog, Track Order, About, Privacy, Terms), social links, \*\***newsletter signup**\*\*.



\###**&#x20;Routes**



\| Route                                                                       | Content                                                                                                                                                              |

\| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

\| \`/\`                                                                         | Homepage (sections below)                                                                                                                                            |

\| \`/all-products\`                                                             | Catalogue with filters: category (grouped by department), brand, supplier, price range, in-stock only; sort (Newest, etc.); \`?category=\` and \`?search=\` query params |

\| \`/product/[slug]\`                                                           | Product detail page                                                                                                                                                  |

\| \`/deals\`                                                                    | All live offers                                                                                                                                                      |

\| \`/cart\`, \`/checkout\`                                                        | Basket & checkout (empty-cart state)                                                                                                                                 |

\| \`/order-tracking\`                                                           | Track by order                                                                                                                                                       |

\| \`/blog\`, \`/blog/[slug]\`                                                     | Blog                                                                                                                                                                 |

\| \`/contact\`, \`/faq\`, \`/delivery\`, \`/returns\`, \`/about\`, \`/privacy\`, \`/terms\` | Content/legal pages                                                                                                                                                  |

\| \`/login\`, \`/register\`, forgot password                                      | Auth                                                                                                                                                                 |

\| \`/user-dashboard\`                                                           | Customer account                                                                                                                                                     |



\###**&#x20;Homepage sections (order as rendered; each managed in admin)**



1\. \*\***Hero section + Hero carousel**\*\* (rotating slides, dots, prev/next)

2\. \*\***"Especially For You" live offers rail**\*\* — offer cards by type: Coupon (code), Flash, BOGO, Buy-X-Get-Y, Bundle, First-order

3\. \*\***Explore Categories**\*\* — category tiles

4\. \*\***Flash Deals**\*\* — countdown timer (HH:MM:SS), "SAVE x%", flash price vs original, "Grab deal"

5\. \*\***Promo / Marketing banner**\*\* (e.g. "Weekend Sale — 40%")

6\. Product rails: \*\***Best Sellers, Trending Now, New Arrivals, Deals & Offers, Top Rated**\*\*

7\. \*\***Recently Viewed**\*\* (per visitor)

8\. \*\***Shop by Collections**\*\* — per-category rails with product counts

9\. \*\***Trust badges**\*\* (Trustpilot / Google rating, tracked delivery)

10\. Promo blocks (New season, Flash sale, New arrivals)

11\. \*\***Featured Videos**\*\* (external embeds)

12\. \*\***Testimonials**\*\* carousel (quote, name, company)

13\. \*\***Trusted By**\*\* logos



\###**&#x20;Product card**



Badges (HOT, SALE, COUPON, FLASH, SAVE %), rating + review count, price / sale price with strike-through, wishlist heart, "Add" (simple product) or "Choose options" (variants → opens chooser).



\###**&#x20;Product detail page**



\- Breadcrumb, image gallery with hover-zoom & click-to-expand lightbox

\- Brand/department, title, rating, SKU, price ("Includes VAT")

\- Variant selectors (e.g. Finish: Natural/Walnut/White) — cannot add an unspecified variant

\- Stock indicator ("In stock — 8 available")

\- \*\***Add to basket**\*\* + \*\***Checkout**\*\* (buy now)

\- Info blocks: free-delivery threshold, returns policy link, secure payment / COD note

\- Specs: category, SKU, origin, weight

\- Tabs: Overview · Product details · Delivery & returns

\- \*\***Reviews & Ratings**\*\*: average, 5→1 star distribution bars, write review (1–5 star with labels Poor→Excellent, 600-char limit), "Verified purchase" badge, guest reviews (rate-limited)

\- \*\***Price-drop / back-in-stock alert**\*\* ("Alert me if the price drops")

\- \*\***Customers Also Bought**\*\* rail



\###**&#x20;Cart & checkout**



\- Basket persisted on device (survives tab close); quantity edit; remove

\- Coupon field — server re-validates (dates, min spend, usage limits) and shows discount as its own line; refusal shows reason

\- Guest checkout allowed

\- Address entry + delivery method selection (standard, named methods, \*\***collection/pickup**\*\* → no address)

\- Total = subtotal + tax + shipping − discount (floored at 0)

\- Payment methods (whatever is enabled): Stripe card, SSLCommerz (cards/bKash/Nagad/Rocket/net banking), manual mobile wallet / bank transfer (buyer enters \*\***TrxID + sender number**\*\*), Cash on Delivery, gift card, loyalty points

\- Order is written \*\***unpaid first**\*\*, then payment session opened → abandoned payments are chaseable

\- Order confirmation page



\###**&#x20;Customer account (\`/user-dashboard\`)**



\- Overview: total orders, in-transit count, wishlist count, recent orders

\- \*\***My Orders**\*\* — history, status, tracking number, \*\***invoice download**\*\*

\- \*\***Wishlist**\*\*

\- \*\***Address Book**\*\*

\- \*\***Profile & Security**\*\* — name, phone, password

\- Loyalty points balance, gift cards



**---**



\##**&#x20;5. Admin Dashboard Features**



\###**&#x20;Shell**



\- Collapsible sidebar grouped by work area (icons-only when collapsed), breadcrumbs

\- Top bar: \*\***global search**\*\* (orders, users, products), light/dark toggle, \*\***notifications**\*\* (unread count), account menu

\- "View storefront" link

\- Nav items hidden if role lacks permission (and route refuses server-side)



\###**&#x20;5.1 Overview**



\- \*\***Dashboard**\*\*: period selector (e.g. last 30 days) + refresh; KPI cards with vs-previous-period delta: total revenue, orders, AOV, customers (new this month), low stock / out of stock, pending orders (amount awaiting payment)

\- Quick actions: Add product, Create campaign, View orders, Manage homepage, Add blog post

\- Sales performance: 12-month revenue trend + orders trend charts

\- Order operations: Processing / Shipped / Delivered counts + recent orders list

\- Inventory alerts: out of stock, low stock, active SKUs & units held

\- Customer activity: new today/month, returning % , avg lifetime spend, registered accounts

\- Live offers: running flash deals and coupon codes with usage counts

\- Recent activity feed (order events with actor: user / gateway / staff)

\- \*\***Analytics**\*\*: revenue, orders, AOV, trends, compare to previous period, export



\###**&#x20;5.2 Sales**



\- \*\***Orders**\*\* — all channels (web, POS, manual); filter by status; search

  - \*\***Order state machine**\*\*: \`Processing → Shipped | Cancelled\`; \`Shipped → Delivered | Returned\`; \`Delivered → Returned\`; Cancelled & Returned are terminal

  - Rule: \*\***unpaid non-COD order cannot ship**\*\* (409)

  - Cancel releases reserved stock; cancel ≠ refund

  - \*\***Payment panel**\*\*: verify/reject manual payments against reference/TrxID (with reason)

  - \*\***Dispatch**\*\*: record courier + tracking number (no carrier booking integration), print label/invoice via browser, update delivery status; tracking shown to customer

  - \*\***Refund**\*\*: full or partial; restock toggle is independent of refund

  - \*\***Documents panel**\*\*: issue invoice / credit note / packing slip / delivery note

  - Timeline of every change with actor

\- \*\***Abandoned Carts**\*\* — contents, value, contact if known, follow-up



\###**&#x20;5.3 Point of Sale (POS)**



\- \*\***Terminal**\*\*: product grid + sale panel, always-focused barcode field (min length setting), search by name/SKU/brand, category rail, "Recent" products, variant chooser, walk-in or attached customer, Pay → method → receipt print/email, keyboard shortcuts, offline-tolerant basket (payment paused offline), mobile layout with bottom bar

\- \*\***Held Carts**\*\*: park sale with label, resume later (re-prices to current catalogue)

\- \*\***POS Orders**\*\*: separate list; reprint receipt; refund line-by-line with per-line restock

\- \*\***POS Customers**\*\*: search/create on the spot (name + phone minimum)

\- \*\***Cash Register**\*\*: open session with counted float; record cash in/out; close with count → variance = float + cash sales − cash refunds + cash in − cash out; closed sessions immutable

\- \*\***POS Reports**\*\*: takings by cashier, register, payment method, hour; date range

\- \*\***POS Settings**\*\*: receipt store details/logo, header/footer text, paper width (58mm/80mm/A4), receipt & order number prefixes, tax-inclusive display, accepted methods, barcode behaviour, per-role till permissions (discount, oversell, refund, drawer, reports)



\###**&#x20;5.4 Catalog**



\- \*\***All Products**\*\* — dense table, search by name/SKU/barcode, filter category/status, column visibility, row quick actions, bulk actions

\- \*\***Add/Edit Product**\*\* — fields listed in §3; handle auto-derived from name; images upload to Cloudinary first

\- \*\***Pricing**\*\* — price, compare-at (auto Sale badge), customer-group/wholesale tier prices

\- \*\***Categories & departments**\*\* — nested, per-category attributes for filters, reorderable

\- \*\***Inventory**\*\* — on hand / reserved / sellable (= on hand − reserved), low-stock filter, movement history per product; \*\***Adjust stock**\*\* (reason + note, corrections by new adjustment only); \*\***Receive delivery**\*\* (book in actual received qty)

\- \*\***Product Bundles**\*\* — sellable only if every component in stock



\###**&#x20;5.5 Customers & CRM**



\- \*\***Customers**\*\* — search, profile with orders/addresses/LTV, customer groups, inactive/banned, export (permissioned)

\- \*\***Customer Insights**\*\* — top spenders, repeat buyers, lapsed, AOV

\- \*\***Loyalty & Rewards**\*\* — earn rate, redemption value, manual balance adjust; birthday & signup-anniversary rewards via daily cron

\- \*\***Messages**\*\* — contact-form inbox, reply, mark handled

\- \*\***Admins**\*\* — pinned view of accounts with dashboard access



\###**&#x20;5.6 Marketing & Growth**



\- \*\***Campaigns & Coupons**\*\* — campaign groups codes; code, % / fixed, min spend, total & per-customer limits, validity window, redemption tracking

\- \*\***Sales & Promotions**\*\* — automatic (no-code) discounts on products / categories / whole shop with dates

\- \*\***Marketing Automation**\*\* — trigger (abandoned cart, delivered, gone quiet/win-back) + delay + message; email or SMS; hourly cron

\- \*\***Newsletter**\*\* — subscribers (footer opt-in), compose / schedule broadcasts

\- \*\***Gift Cards**\*\* — issue, lookup balance/history by code (rate-limited), adjust

\- \*\***Free Gifts & BOGO**\*\* — condition (product/category/basket value) → gift or 2nd-item discount; dates; gift stock cap



\###**&#x20;5.7 Storefront content (CMS)**



\- \*\***Homepage**\*\* — ordered section list; reorder, hide/show

\- \*\***Hero Section**\*\* (headline, subheading, button text/link, background image)

\- \*\***Hero Carousel**\*\* (slides with image + link, drag reorder)

\- \*\***Promo Sections**\*\*, \*\***Marketing Banners**\*\* (full-width, linked)

\- \*\***Flash Deals**\*\* (products + end time; countdown is display-only — pair with a promotion)

\- \*\***Testimonials**\*\*, \*\***Featured Videos**\*\* (embed URLs), \*\***Topbar**\*\*, \*\***Trusted By**\*\* logos

\- \*\***Blog**\*\* — title, slug, cover image, rich body, draft/published

\- \*\***Merchandising**\*\*: \*\***Featured Products**\*\* (pin + drag order per rail) and \*\***Merchandising Rules**\*\* (best sellers first, newest, in-stock first, bury OOS); pins beat rules



\###**&#x20;5.8 Analytics & Tracking (first-party event pipeline)**



\- \*\***Overview**\*\* — revenue, conversion, delivery health

\- \*\***Event Stream**\*\* — raw events, payloads, delivered/failed/retried, replay failed

\- \*\***Conversion Funnel**\*\* — view → add to cart → checkout → purchase (by session)

\- \*\***Attribution Reports**\*\* — orders by channel/campaign

\- \*\***Tracking Destinations**\*\* — ad/analytics platforms & custom endpoints, encrypted creds, test event, health indicator, "Run now" dispatcher

\- \*\***Event Definitions**\*\* — event catalogue & required properties

\- \*\***Data Quality**\*\* — completeness, duplicates, delivery failures

\- \*\***Consent & Privacy**\*\* — consent state, data-subject export & erasure requests, retention

\- \*\***Tracking Settings**\*\* — retention, sampling, retries, test mode

\- \*\***Audit Logs**\*\* — who changed tracking config

\- Visitor IPs stored as \*\***salted hash**\*\*; events can be globally disabled; write timeout so tracking never slows shoppers

\- \*\***Pixels**\*\* (stored in DB, injected server-side, no redeploy): GTM (head + noscript), GA4, Meta Pixel, TikTok Pixel, custom header/body scripts; PageView fired on every client navigation



\###**&#x20;5.9 Operations**



\- \*\***Tax & Shipping**\*\* (4 tabs): Charges (tax on/off, name e.g. VAT, rate %, standard delivery fee, free-over threshold) · Shipping methods (name, price, description/lead time, active, collection flag; threshold doesn't apply to named methods) · Delivery page copy · \*\***Checkout preview simulator**\*\*

\- \*\***Payments**\*\*:

  - Stripe — enable, test/live, publishable key, write-only secret & webhook secret (redacted on read), checkout label/description, webhook URL copy (events: \`checkout.session.completed\`, \`checkout.session.expired\`, async payment succeeded/failed), optional return URLs; sessions expire 30 min

  - SSLCommerz — enable, sandbox/live, store ID, write-only store password, label, IPN URL copy, return URLs

  - Manual methods (multiple, e.g. bKash, Nagad): logo, name, type (mobile wallet / bank transfer), wallet number, account type (personal/agent/merchant), account name, checkout instructions, require TrxID toggle

  - Cash on Delivery — label/instructions; payment stays pending until collected

\- \*\***Invoices & Documents**\*\*: seller details snapshot, per-type numbering (prefix INV/CN/PS/DN, padding 1–10 default 6, include year/month, reset never/yearly/monthly), templates, atomic number allocation, void (never delete), credit note references invoice



\###**&#x20;5.10 Staff & Access (RBAC)**



\- \*\***Staff**\*\* — add by email, assign role, deactivate (never delete, preserves history)

\- \*\***Roles & Permissions**\*\* — permission keys \`resource.action\`, grouped by module, risk-marked, dependencies enforced (e.g. \`orders.edit\` requires \`orders.view\`), changes picked up within seconds (no re-login)

\- \*\***Access Log**\*\* — grants/revocations with actor & time

\- Recovery path: CLI \`scripts/set-admin.ts\` + \`npm run migrate:rbac\` (no web bootstrap page — deliberate security choice)



\###**&#x20;5.11 Store settings**



\- \*\***Site Settings**\*\*: store name, logo, favicon, primary/secondary colours, contact details, \*\***currency**\*\* (21 ISO codes incl. BDT; no conversion — prices are plain numbers; order locks currency), locale, timezone, \*\***10 themes**\*\* (Soft Modern default, Ocean Commerce, Sunset Market, Botanical, Luxury Editorial, Monochrome, Berry Pop, Indigo Tech, Citrus, High Contrast WCAG AA) each with light+dark; theme applied server-side via \`data-site-theme\` on \`\<html>\` (no flash)

\- \*\***Integrations**\*\*: Cloudinary & SMTP cards with \_*Configured*\_ vs \_*Connected*\_ (test passed) states, Test connection / Test upload, shows which source (env vs DB) is active

\- \*\***Footer**\*\*, \*\***Legal & Content**\*\* pages

\- \*\***Documentation**\*\* — in-app manual: searchable, filter by audience (Owner/Admin, Staff, Developer, Shopper), deep-linkable sections, each article: summary → why it exists → when to use → steps → fields → Admin→Backend→DB→Storefront flow → permissions → see also. Manual is data and has tests (fails on dead permission keys/routes/env vars).

\- \*\***Profile**\*\*



**---**



\##**&#x20;6. Permission Keys (observed)**



\`\`\`

admin.access

orders.view  orders.edit  orders.cancel  orders.refund  orders.dispatch  orders.abandoned.view

pos.access  pos.sale.create  pos.held.manage  pos.orders.view  pos.refund

pos.customers.manage  pos.reports.view  pos.settings.manage  (+ register open/close, discount, oversell)

products.create  products.edit  categories.manage  bundles.manage

inventory.view  inventory.adjust  inventory.receive

customers.view  customers.create  customers.edit  customers.export

loyalty.manage  messages.manage  giftcards.manage

marketing.view  campaigns.manage  promotions.manage

storefront.view  storefront.manage  merchandising.manage

tracking.view  tracking.destinations.manage  tracking.settings.manage

tracking.privacy.manage  tracking.audit.view

settings.general.view  settings.general.manage  settings.shipping.manage

settings.payment.view  settings.payment.manage  settings.integrations.manage  settings.legal.manage

documents.templates.view  documents.templates.manage  documents.settings.manage

documents.issue  documents.void  documents.credit_note.create

roles.view  roles.create  roles.edit  roles.delete  roles.permissions.manage

\`\`\`



Suggested default roles: Admin (all), Manager, Cashier (pos.\_*), Warehouse (inventory.*\_, orders.dispatch), Marketing (marketing/storefront).



**---**



\##**&#x20;7. Security & Ops Checklist**



\- Secrets server-only; \`NEXT_PUBLIC\_\` prefix is the entire client boundary — audit it.

\- Integration credentials (Cloudinary secret, SMTP pass, tracking creds) \*\***encrypted at rest**\*\* with \`SETTINGS_ENCRYPTION_KEY\`; server refuses to store plaintext.

\- Payment secrets write-only; redacted in API reads.

\- Rate limits (Upstash) on: sign-in, register, password reset, guest reviews, gift-card lookup, checkout.

\- Stripe webhook signature verified on raw body; settlement idempotent (webhook + callback).

\- Server re-validates coupons, prices, state transitions — never trust the browser.

\- Upload allow-list: JPEG, PNG, WebP, AVIF only (no SVG — XSS risk); default 5 MB, max 25 MB.

\- Salted IP hashing for analytics.

\- Cron endpoints refuse everything when secret unset.

\- Separate DB for preview/staging.

\- Invoices immutable, numbers never reused; stock & money changes are ledgered with actor.



\###**&#x20;Environment variables**



Required: \`MONGODB_URI\`, \`NEXTAUTH_SECRET\`, \`NEXTAUTH_URL\`.

Optional groups: site URLs (\`NEXT_PUBLIC_SITE_URL\`, \`NEXT_PUBLIC_APP_URL\`, \`NEXT_PUBLIC_API_URL\`) · encryption (\`SETTINGS_ENCRYPTION_KEY\`, \`TRACKING_SECRET_KEY\`) · Google OAuth · Cloudinary · SMTP (+\`MAIL_DEBUG\`) · Stripe (\`STRIPE_PUBLISHABLE_KEY\`, \`STRIPE_SECRET_KEY\`, \`STRIPE_WEBHOOK_SECRET\`, \`STRIPE_LIVE\`) · cron (\`CRON_SECRET\`, \`TRACKING_CRON_SECRET\`, \`REVALIDATE_SECRET\`) · Upstash · SMS (\`SMS_ACCOUNT_SID\`, \`SMS_AUTH_TOKEN\`, \`SMS_FROM_NUMBER\`, \`SMS_API_URL\`) · VAPID push · Cloudflare purge · events (\`EVENTS_DISABLED\`, \`EVENT_IP_HASH_SALT\`, \`EVENT_WRITE_TIMEOUT_MS\`) · Mongo pool/timeout/storage warning · \`LOG_LEVEL\` · demo mode flags.

DB/integration settings stored in the dashboard \*\***override**\*\* env values.



\###**&#x20;Scripts**



\`npm test\` · \`npm run lint\` · \`npm run docs:api-check\` · \`npm run docs:build\` · \`npm run docs:inventory\` · \`npm run migrate:rbac\` · \`npx tsx --env-file=.env scripts/set-admin.ts \<email>\` · seed/reset demo data scripts.

No E2E suite — checkout, sign-in and till verified manually (worth adding Playwright in your build).



**---**



\##**&#x20;8. Build Order Recommendation (for my own store)**



1\. \*\***Foundation**\*\* — auth, User/Role/permission registry, settings doc, theme tokens, admin shell + nav guard.

2\. \*\***Catalog**\*\* — categories, products + variants, Cloudinary upload, storefront listing/filter/PDP.

3\. \*\***Cart & checkout**\*\* — device-persisted cart, tax/shipping engine (pure module), order creation (unpaid-first), COD + manual wallet (bKash/Nagad with TrxID verification).

4\. \*\***Order ops**\*\* — state machine, payment verification, dispatch, refunds, stock reservation + StockMovement ledger, emails.

5\. \*\***Gateways**\*\* — SSLCommerz (IPN) and/or Stripe (webhook), idempotent settlement.

6\. \*\***Customer account**\*\* — orders, invoices, wishlist, addresses, reviews.

7\. \*\***Marketing**\*\* — coupons, promotions, flash deals, BOGO, gift cards, loyalty, newsletter, abandoned carts + cron automations.

8\. \*\***CMS**\*\* — homepage section builder, banners, blog, legal pages, merchandising rules.

9\. \*\***Analytics**\*\* — dashboard KPIs, pixels injection, then first-party event pipeline if needed.

10\. \*\***POS**\*\* — only if you sell in person.

11\. \*\***Hardening**\*\* — rate limits, encryption at rest, audit logs, OpenAPI, tests on pure modules, E2E.
