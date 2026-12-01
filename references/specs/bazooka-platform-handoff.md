\#**&#x20;Handoff: Bazooka Bagz — white-label commerce platform (Phase 1)**



\> \*\***Paste this whole file into Claude Code as the build brief.**\*\* It is self-contained. The bundled \`.dc.html\` files are the interactive reference; open \`Bazooka Bagz.dc.html\` in a browser (with \`support.js\`, \`iconly.js\`, \`image-slot.js\`, \`ProductCard.dc.html\` beside it) to click through every screen.



**---**



\##**&#x20;0. Prompt for Claude Code**



You are building a production, \*\***white-label e-commerce platform**\*\* from an HTML prototype. The prototype brand is "Bazooka Bagz" (Dhaka, Bangladesh — waxed-canvas bags), but \*\***nothing brand-specific may be hard-coded**\*\*: store name, logo, favicon, colours, theme, currency, locale, timezone, contact details, footer, legal pages and every integration credential are owner-editable from the admin and stored in the database.



\*\***Stack (required)**\*\*



\- Next.js 16 (App Router, React Server Components, Server Actions, Route Handlers), TypeScript strict

\- Supabase: Postgres, Auth, Row Level Security, Storage (fallback), Realtime (admin notifications), Edge Functions / pg_cron for scheduled jobs

\- Tailwind CSS v4.3 with CSS variables for theming (no hard-coded colours in components)

\- ImageKit as the default media provider (upload, transformations, responsive \`srcset\`),fallback cloudinary and other if good free of cost add&#x20;

\- Zod for validation, react-hook-form on complex forms, TanStack Table for admin tables, \`next-intl\` (or equivalent) for locale/number/currency formatting

\- Vitest + Playwright; ESLint + Prettier



\*\***Provider architecture (required).**\*\* Every external service sits behind an interface with an adapter registry, selected and configured per store in admin (credentials encrypted at rest, write-only, shown redacted):

\| Capability | Interface | Adapters to ship | Others must be pluggable |

\|---|---|---|---|

\| Media | \`MediaProvider\` (upload, delete, url(transform)) | \*\***ImageKit**\*\* (default), Supabase Storage | Cloudinary, S3 |

\| Email | \`EmailProvider\` | SMTP, Resend,Microsoft Graph | Postmark, SES |

\| SMS | \`SmsProvider\` | SSL Wireless / BulkSMSBD, Twilio | — |

\| Payments | \`PaymentProvider\` (createSession, verifyWebhook, refund) | Stripe Checkout, SSLCommerz, Manual (bKash/Nagad/bank), Cash on delivery | bKash PGW API |

\| Courier | \`CourierProvider\` (createShipment, track) | Manual tracking number, Steadfast, Pathao | RedX |

\| Tracking | \`TrackingDestination\` (send, test) | GA4 Measurement Protocol, Meta CAPI, TikTok Events API, Custom webhook (HMAC) | Google Ads |



Each integration card in admin shows \*\***Configured**\*\* (credentials saved) vs \*\***Connected**\*\* (last test passed), which source is active (env vs DB; env wins), and a \*\***Test connection**\*\* button.



\*\***Non-negotiables**\*\*



1\. Fully responsive from 360px to 1920px. The storefront is mobile-first. The admin collapses its sidebar to icons at <1200px and to a drawer at <960px; tables scroll horizontally inside their card, never the page. Tap targets ≥ 44px.

2\. Theming: 10 themes × light/dark, applied server-side through \`\<html data-site-theme="…" data-theme="light|dark">\` (no flash). Owner colour overrides are layered on top as CSS variables.

3\. Money is stored as \*\***integer minor units**\*\* plus an ISO currency code. Orders lock the currency they were placed in. No FX conversion.

4\. Every admin mutation is a Server Action that checks a \`resource.action\` permission server-side, then writes an \`audit_log\` row.

5\. RLS on every table. Shoppers see only their own orders/addresses/points; staff access goes through \`has_permission(auth.uid(), 'orders.update')\`.

6\. Respect \`prefers-reduced-motion\`. Visible focus ring (2px, theme \`--mustard\`) on every interactive element. WCAG AA contrast in every theme (the "High Contrast" theme must pass AAA for text).

7\. Tracking never slows shoppers: event writes are fire-and-forget with a configurable timeout (default 250 ms), dispatched by a background job; visitor IPs stored only as a salted SHA-256 hash.



Build in the phases in §9. After each phase, run type-check, lint, unit and e2e tests, and seed data so the screen is demoable.



**---**



\##**&#x20;1. About the design files**



The files in this bundle are \*\***design references created in HTML**\*\* — an interactive prototype showing intended look, copy and behaviour. They are \*\***not**\*\* production code. Recreate them in Next.js/Tailwind using the patterns above. State, seed data and business rules in the prototype's logic class (\`class Component\` inside \`Bazooka Bagz.dc.html\`) are a reliable spec for validation rules, statuses and edge cases — read it.



\##**&#x20;2. Fidelity**



\*\***High-fidelity.**\*\* Colours, type, spacing, radii, copy and interactions are final. Match them, but express them as Tailwind utilities on top of the theme tokens in §7.



**---**



\##**&#x20;3. Information architecture**



\###**&#x20;Storefront routes**



\| Route                                                                                                           | Screen                                                          |

\| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------- | ------- | ------- | ----- | ------------- | ------------------------------------- |

\| \`/\`                                                                                                             | Home (sections are owner-ordered & toggleable, see §4.1)        |

\| \`/shop\`, \`/category/[...slug]\`                                                                                  | Catalogue (nested categories)                                   |

\| \`/products/[slug]\`                                                                                              | Product detail                                                  |

\| \`/deals\`                                                                                                        | All live offers + flash deals + sale items                      |

\| \`/cart\` (drawer on all pages + full page)                                                                       | Bag                                                             |

\| \`/checkout\`, \`/checkout/confirmation/[id]\`                                                                      | Checkout, confirmation                                          |

\| \`/wishlist\`                                                                                                     | Saved items (local for guests, DB for users, merged on sign-in) |

\| \`/blog\`, \`/blog/[slug]\`, \`/about\`                                                                               | Content                                                         |

\| \`/help/[faq                                                                                                     | shipping                                                        | returns | contact | privacy | terms | custom-slug]\` | Help centre (custom pages from admin) |

\| \`/track\`                                                                                                        | Track an order by ID + phone                                    |

\| \`/account\` (orders, order detail, addresses, wishlist, rewards & gift cards, profile & security, notifications) | Customer account                                                |

\| \`/sign-in\`, \`/sign-up\`, \`/reset\`                                                                                | Auth (email + password, magic link, phone OTP optional)         |



\###**&#x20;Admin (\`/admin\`) — sidebar groups**



\- \*\***Store:**\*\* Overview

\- \*\***Catalog:**\*\* Products, Categories, Inventory, Bundles, Reviews, Merchandising

\- \*\***Sales & customers:**\*\* Orders, Abandoned carts, Customers, Customer insights, Loyalty & rewards, Messages

\- \*\***Marketing:**\*\* Campaigns & coupons, Sales & promotions, Automation, Newsletter, Gift cards, Free gifts & BOGO, Flash deals, Storefront blocks (topbar, banners, promo sections, testimonials, videos, trusted-by), Blog

\- \*\***Analytics & tracking:**\*\* Overview, Event stream, Conversion funnel, Attribution, Destinations, Event definitions, Data quality, Consent & privacy, Tracking settings, Pixels, Audit log

\- \*\***Point of sale:**\*\* Terminal, Held carts, POS orders, Register, POS reports, POS settings

\- \*\***Operations:**\*\* Tax & shipping, Payments, Invoices & documents

\- \*\***Settings:**\*\* Site settings, Homepage, Integrations, Footer, Legal & content, Documentation, Staff & roles, Admins, Your profile, Activity log



Admin shell: sticky top bar with global search (orders by ID/name/phone, customers, products, admin pages; Enter opens first hit; on <960px a search icon opens a full-width overlay), notifications popover (live, derived — see §5.10), account menu (profile, activity log, docs, view storefront, sign out), "Store" link.



**---**



\##**&#x20;4. Screens — storefront**



\###**&#x20;4.1 Home**



Order (default, owner can reorder/toggle every block in \*\***Settings › Homepage**\*\*): announcement bar → header → \*\***Hero**\*\* → Shop by category → Especially for you (offers rail) → Best sellers → Flash deals → Promotional banner → Trending → New arrivals → Deals & offers → Top rated → Recently viewed → Shop by collection → Brand editorial → All products → Trust badges → Featured videos → Testimonials → Trusted by → Newsletter → Footer.



\- \*\***Hero**\*\* (keep exactly this alignment): full-width section \`max-width:1440px\`, \`min-height:max(760px,min(880px,100vh-40px))\`. Giant background word (owner text, default "BAZOOKA") in Archivo 800 at \`font-stretch:62%\`, uppercase, white→transparent vertical gradient clipped to text, behind everything. Left column: H1 two lines, uppercase, Archivo 800 \`font-stretch:125%\`, \`clamp(44px,4.9vw,78px)\`, line-height .98, tracking −0.035em; 17px description (max 420px); two pill CTAs (52px tall; primary ink-filled, secondary card with border). Bottom-left brown card (#8B4A32 bg, mustard text, 24px/800 uppercase): "Made in Dhaka. Carried everywhere." Centre: cutout image (transparent PNG) bottom-aligned, height 90%. Round 116px "Shop now" badge (brown, 3px dashed mustard border, 6px brown outline, rotated −16°, hover → −4° & scale 1.04). Right column: stats (4.8/5 from 2,300 reviews; 30 days free returns) and a 290×300 green arch card (top radius 145px) with a small cutout and "Waxed canvas. Brass hardware." Owner can flip the layout to mirror (text right). Headline animates in (\`rise\` 28px, .6s). On mobile: stacks text → image → stats; background word shrinks.

\- \*\***Offers rail**\*\* — horizontal snap-scroll cards (300px): type pill (First order / Coupon / Flash / BOGO / Buy X get Y / Bundle), title, sub-line, CTA (Copy code → writes code to clipboard and pre-fills bag coupon; Grab deal; Shop now; Add bundle).

\- \*\***Flash deals**\*\* — card per deal: image, save badge, name, price/was, \*\***live HH:MM:SS countdown**\*\* (ink tiles), stock-left bar, Grab deal. Countdown is display-only; price only drops if a linked promotion is active.

\- \*\***Product rails**\*\* (Best sellers, Trending = reviews/age, Deals = compare-at or promo, Top rated = rating with ≥40 reviews, New arrivals, Recently viewed from local history). Best sellers/New arrivals honour \*\***Merchandising**\*\*: pinned products first in pinned order, then rules (best sellers first, newest, in-stock first, bury out-of-stock).

\- \*\***Shop by collection**\*\* — one row per active top-level category with 4 product tiles.

\- \*\***Trust badges**\*\*, \*\***Featured videos**\*\* (16:9 thumbnails, glass play button, opens embed), \*\***Trusted by**\*\* logos — all from admin blocks.

\- Sections below the fold must lazy-render (intersection observer) — the prototype froze when all rendered at once.



\###**&#x20;4.2 Product card (shared)**



4:5 image on card bg, 22px radius, 1px line border; badge (Sale/New/Low stock) top-left; wishlist heart top-right (pop animation); category label 12px ink2; name 16px/600 \`font-stretch:112%\`; price 15px/700 + struck compare-at; rating stars; circular 44px add button. Products with >1 colour or an option set show \*\***"Choose options"**\*\* which opens a modal chooser (image, colour swatches, option pills with sold-out strike-through, qty stepper, Add to bag, "See full details").



\###**&#x20;4.3 Catalogue**



Title + sub-copy; sort (Newest, Price ↑, Price ↓); filter row: sub-category chips (when the category has children), \*\***colour swatches**\*\*, \*\***option filter**\*\* (Size / Capacity / Phone model), \*\***Material**\*\*, Price (Any / <2,000 / 2,000–5,000 / >5,000), Department (All/Women/Men/Unisex/Accessories), In-stock toggle, Clear filters. Which attribute filters show is configured per category in admin, and a row only appears when products differ on it. Parent category lists its children's products. 12 per page with pagination; out-of-stock buried when the rule is on.



\###**&#x20;4.4 Product detail**



Gallery: 1:1 main image with \*\***hover zoom (scale 1.8 following cursor)**\*\*, 4 thumbnails (front/side/inside/on body), \*\***full-screen lightbox**\*\* with prev/next and "x of 4". Info: category, name, rating + count, price (+ "Includes VAT" / "+ VAT at checkout"), colour swatches, option pills, qty, \*\***Add to bag**\*\* (idle → adding spinner → "Added" check), \*\***Buy now**\*\* (adds and goes to checkout), wishlist, share. Back-in-stock / price-drop \*\***alert**\*\* (email for guests). Accordions: description, materials & care, delivery & returns. Reviews: summary bars, list, \*\***Write a review**\*\* (1–5 stars with hover labels Poor→Excellent, headline 80 chars, body 20–600 chars with counter, name for guests, guests max 3/hour, "Verified purchase" if they bought it; goes to moderation queue).



\###**&#x20;4.5 Bag & checkout**



Bag lines show promo badge and struck original. Summary computes in this order (implement as one pure \`priceBag()\` used by bag, checkout, POS and server):



1\. Subtotal at list price → 2. automatic \*\***promotions**\*\* (best single promo per line; customer-group tier price counts as a promo) → 3. \*\***BOGO / 2nd-item %**\*\* and \*\***bundle**\*\* prices → 4. \*\***coupon**\*\* (min spend, % / fixed / free shipping, start/end, total & per-customer limits, first-order-only) → 5. \*\***shipping**\*\* (selected method; Standard uses fee + free-over threshold; named methods always charge their own price; collection = no address) → 6. \*\***tax**\*\* (included or added, name e.g. VAT, rate %) → 7. \*\***gift card**\*\* (partial allowed, remainder stays on card) → 8. \*\***loyalty points**\*\* (min to redeem, 100 pts = configurable value) → total. Free gifts appear as ৳0 lines. Progress bar to free delivery.

   Checkout: details (name, phone \`01XXXXXXXXX\`, email, address, city, 4-digit postal — address fields hidden for pickup), delivery method radios, payment radios (only active methods, in admin order), manual wallets require \*\***TrxID (8–12 A–Z0–9)**\*\* and \*\***sender number**\*\*, gift-card box, points toggle, place order. If gift card + points cover everything, no payment needed. Inline errors, focus first error. Confirmation page with order number, timeline and tracking link.



\###**&#x20;4.6 Account**



Header greeting with \*\***avatar**\*\* (blob avatar default — see §6.4). Tabs: Orders (list + detail with timeline), Addresses (CRUD, default), Wishlist, \*\***Rewards & gift cards**\*\* (points balance, worth, tier Bronze/Silver/Gold with progress, earn/redeem explanation, history ledger, gift-card wallet cards, add card by code — lookups rate-limited 5 / 10 min), \*\***Profile & security**\*\* (profile picture: Blob/Photo toggle, 21 shapes, 10 colours, 12 faces, Shuffle, Reset; name, email, phone; change password; sign out), Notifications preferences.



**---**



\##**&#x20;5. Screens — admin (behaviour spec)**



All list screens share one \*\***DataTable**\*\*: title + description, primary action(s), sub-tabs with counts, search, sortable columns, sticky header, row actions, empty state, horizontal scroll inside card on small screens. All settings screens share a \*\***SettingsForm**\*\*: cards of fields (text, number with unit, textarea, select, segmented, toggle, date, colour swatches, image drop, write-only secret with "Replace", copyable URL, code preview, note), a sticky dark \*\***"You have unsaved changes — Discard / Save changes"**\*\* bar, field-level validation. Detail views open in a right \*\***drawer**\*\* (540px, full-width on mobile).



5.1 \*\***Overview**\*\* — greeting with pending count, quick actions (Add product, Orders to confirm, New coupon, Receive stock, Open POS), KPI cards, revenue chart, top products, low stock, customer activity (live), live offers, staff activity.

5.2 \*\***Products**\*\* — table + full editor (name, slug, description, category, tags, status Active/Draft/Hidden, price, compare-at with discount %, \*\***VIP & Wholesale tier prices**\*\* (must be < price), \*\***barcode EAN-13**\*\*, variants (colour × option) with SKU/stock each, images (ImageKit, drag order), SEO title/description with Google preview).

5.3 \*\***Categories**\*\* — nested (parent select, one level), nav label (≤14 chars) with live pill preview, description (≥20 chars to publish), cover image, filter attributes chips (Colour, Size, Capacity, Material, Compartments, Device, Strap), status Draft/Active/Hidden, product list. Hidden removes it from all storefront nav.

5.4 \*\***Inventory**\*\* — KPI (on hand, low, out), stock table (on hand / reserved / available), \*\***Adjust**\*\* (± qty, reason Count correction/Damaged/Lost/Returned, note), \*\***Receive delivery**\*\* (qty + PO ref), \*\***Movements**\*\* ledger (immutable; sales/refunds/POS write here too).

5.5 \*\***Bundles**\*\* — two+ products and a bundle price below their sum; applies automatically in bag.

5.6 \*\***Orders**\*\* — tabs Pending/Confirmed/Processing/Shipped/Delivered/Returned/Cancelled. Drawer: customer, lines, totals, timeline, and:



\- \*\***State machine**\*\*: Pending→Confirmed|Cancelled; Confirmed→Processing|Cancelled; Processing→Shipped|Cancelled; Shipped→Delivered|Returned; Delivered→Returned. Only legal next steps are offered. \*\***Unpaid non-COD orders cannot ship**\*\*; Shipped requires courier + tracking number.

\- \*\***Payment verification**\*\* for manual wallets: shows method, TrxID, sender number, expected amount → Approve (marks Paid, auto-confirms) / Reject (reason required, customer SMS'd).

\- \*\***Dispatch**\*\*: courier select + tracking number (6–20 A–Z0–9-) → auto-issues packing slip.

\- \*\***Refund**\*\*: Full / Partial (≤ remaining), reason, \*\***separate "put items back in stock" toggle**\*\*, issues a \*\***credit note referencing the invoice**\*\*; payment status → Refunded / Partly refunded.

\- \*\***Documents**\*\* panel (invoice, packing slip, delivery note, credit notes, download PDF).

\- Staff activity + internal notes. Each status change SMS's the customer and updates \`/track\`.

  5.7 \*\***Abandoned carts**\*\* — open / reminded / recovered, value left, step where they left, Send reminder (email or SMS).

  5.8 \*\***Customers & CRM**\*\* — table with blob avatars, groups VIP/Regular/Wholesale, statuses Active/Inactive (no order 90 days)/Blocked, \*\***Add customer**\*\* (phone required & unique), export CSV (permission + audit), profile drawer (LTV, AOV, points, birthday, address, recent orders, add points, change group, export data, block). \*\***Insights**\*\* (top spenders, repeat buyers, lapsed, AOV by group). \*\***Loyalty**\*\* (earn per ৳100, value of 100 pts, min redeem, expiry, birthday & anniversary rewards via daily 03:00 cron, manual adjust with reason → ledger). \*\***Messages**\*\* inbox from the contact form (reply by email, mark handled, reopen).

  5.9 \*\***Marketing**\*\* — Coupons & campaigns; Promotions (scope product/category/whole shop, % or fixed, dates, pause); Automation flows (trigger Abandoned cart / Delivered / Gone quiet, delay, Email/SMS, message with \`{first_name} {order_id} {bag_link}\`, hourly cron); Newsletter (compose, schedule, audiences, test send, subscribers); Gift cards (issue with generated \`GC-XXXX-XXXX\`, lookup rate-limited, history, adjust, disable); Free gifts & BOGO (condition product/category/basket value → free gift or 2nd item %, gift stock cap); Flash deals (product, end time, linked promotion); Storefront blocks; Blog (title, slug, cover, rich body, Draft/Published); Merchandising (pins per rail with up/down/remove + rules).

  5.10 \*\***Notifications**\*\* (derived live via Supabase Realtime): orders awaiting payment verification, out-of-stock products (+ alert subscribers count), open messages, reviews awaiting moderation, failing tracking destinations, pending data-subject requests. Per-user read state; "Mark all read"; empty state "You are all caught up."

  5.11 \*\***Analytics & tracking**\*\* — first-party \`events\` table → dispatcher → destinations. Event stream (status Delivered/Failed/Retrying, payload drawer, replay failed), funnel by session, attribution last/first click by UTM/click-id, destinations (health Healthy/Degraded/Failing/Off, test event, run dispatcher now, redacted creds), event definitions catalogue with required props, data quality (completeness, dedupe by event_id, failures), consent & privacy (banner, retention, export/erasure requests), tracking settings (enable, test mode, sampling %, write timeout ms, retries, backoff, dispatcher interval, rotate IP salt), \*\***Pixels**\*\* (GTM head + noscript, GA4, Meta, TikTok, custom head/body scripts — stored in DB, injected server-side in \`app/layout.tsx\`, PageView on every client navigation via a route-change listener; live preview of injected code), audit log (immutable).

  5.12 \*\***Point of sale**\*\* — Terminal: product grid with search, \*\***barcode scan input (Enter adds)**\*\*, category chips; sale panel with customer picker (group prices apply), lines with qty steppers, discount % (capped by setting and \`pos.discount\` permission), subtotal/discount/total/VAT included, pay Cash (quick-tender buttons, change/short) / Card / bKash (TrxID), Charge, Hold cart, Clear; receipt modal (store header/footer from settings, Print / SMS / Done; prints the \*\***charged**\*\* unit price). Held carts (resume). POS orders. Register (open with float, cash in/out with reason, close with counted cash → over/short recorded; payments blocked while closed if setting on). POS reports. POS settings (require register, round cash to nearest 10, max discount, receipt text, SMS receipts). POS sales decrement stock and write inventory movements.

  5.13 \*\***Operations**\*\* — Tax & shipping (Charges, Shipping methods incl. collection, Zones, Delivery page copy, \*\***checkout preview simulator**\*\* using the same \`priceBag()\`), Payments (Stripe: enable, test/live, publishable key, write-only secret & webhook secret, label, webhook URL copy with events \`checkout.session.completed\`, \`.expired\`, \`.async_payment_succeeded\`, \`.async_payment_failed\`, return URLs, 30-min sessions; SSLCommerz: sandbox/live, store ID, write-only password, IPN URL; Manual methods: logo, name, type wallet/bank, number, account type personal/agent/merchant, account name, instructions, require TrxID; COD label/instructions, stays pending until collected), Invoices & documents (seller snapshot, per-type numbering prefix INV/CN/PS/DN, padding 1–10 default 6, include year/month, reset never/yearly/monthly, \*\***atomic allocation via Postgres sequence/row lock**\*\*, void never delete, templates A4/A5/80mm thermal).

  5.14 \*\***Settings**\*\* — Site settings (store name, logo, favicon, support email/phone/address, \*\***currency**\*\* from 21 ISO codes, locale, timezone, \*\***10 themes**\*\* with light+dark preview cards, primary/secondary overrides), Homepage (hero copy/layout, section order & toggles), Integrations (§0 table), Footer, Legal & content pages, \*\***Documentation**\*\* (in-app manual: searchable, audience filter Owner/Admin · Staff · Developer · Shopper, deep links, article = summary → why → when → steps → fields → Admin→Backend→DB→Storefront flow → permission → see also; stored as data with a test that fails on dead permission keys/routes/env vars), \*\***Staff & roles**\*\* (members; permission matrix per role with \`resource.action\` keys, granting an action auto-grants \`.view\`, revoking view revokes all on resource, high-risk keys marked; \*\***access log**\*\* of grants/revocations), Admins (accounts with dashboard access, last sign-in, hashed IP, 2FA), Profile (details, password ≥10 chars for admins, 2FA, sessions), Activity log.



**---**



\##**&#x20;6. Behaviour details**



6.1 \*\***Motion**\*\* — ease-out \`cubic-bezier(.23,1,.32,1)\` for UI; press feedback \`scale(.97)\` 140ms on buttons; drawers/sheets \`translateY(-12px) scale(.98)\` → none in 250ms; fades 200ms; toggles knob 250ms; hero rise 600ms. All disabled under reduced-motion.

6.2 \*\***Toasts**\*\* — bottom-centre, auto-dismiss 3s, one at a time, used for every save/confirm.

6.3 \*\***Validation copy**\*\* — keep the prototype's human messages (e.g. "Phone numbers are 11 digits starting with 01", "Postal codes are 4 digits", "Enter the 8–12 character transaction ID from your SMS").

6.4 \*\***Avatars**\*\* — default is a deterministic blob from https\://github.com/c0le0ni/blob-avatar (load \`https\://blob.coleoni.com/v2/embed.js\`, \`\<blob-avatar shape color expression seed>\`), seeded from FNV-1a hash of the lowercased email → shape (21), colour (10), expression (12), seed. Users may override (stored on \`profiles.avatar\`) or upload a photo (ImageKit, circular crop).

6.5 \*\***Persistence**\*\* — guests: cart, wishlist, recently viewed in localStorage, merged into DB on sign-in.

6.6 \*\***SEO**\*\* — \`generateMetadata\` per route from store settings, product JSON-LD, sitemap, robots, OpenGraph images via ImageKit transforms.



\##**&#x20;7. Design tokens (Soft Modern — default theme)**



Font: \*\***Archivo**\*\* variable (Google Fonts, \`wdth 62..125\`, \`wght 100..900\`). Display/headings uppercase, \`font-stretch:118–125%\`, tracking −0.02 to −0.035em. Body 14–17px/1.5–1.6.



\| Token                      | Light                                                        | Dark                                                  |

\| -------------------------- | ------------------------------------------------------------ | ----------------------------------------------------- |

\| \`--bg\`                     | #EEECE8                                                      | #0B1411                                               |

\| \`--bg2\`                    | #E4E1DB                                                      | #101C17                                               |

\| \`--card\`                   | #F8F7F4                                                      | #14211C                                               |

\| \`--ink\`                    | #0D2B20                                                      | #EDEAE3                                               |

\| \`--ink2\`                   | #56625B                                                      | #A2ACA6                                               |

\| \`--line\`                   | rgba(13,43,32,.12)                                           | rgba(237,234,227,.12)                                 |

\| \`--green\` (primary)        | #0E5A3B                                                      | #1C7A51                                               |

\| \`--onGreen\`                | #F4F2ED                                                      | #F4F2ED                                               |

\| \`--brown\` (secondary)      | #8B4A32                                                      | #A65B3D                                               |

\| \`--mustard\` (accent/focus) | #F2C232                                                      | #F2C232                                               |

\| \`--ok\`                     | #1E7A4C                                                      | #4CC28A                                               |

\| \`--err\`                    | #B23A2A                                                      | #F07B68                                               |

\| \`--glass\`                  | rgba(238,236,232,.74) + blur 12px                            | rgba(11,20,17,.74)                                    |

\| \`--scrim\`                  | rgba(13,43,32,.38)                                           | rgba(0,0,0,.55)                                       |

\| \`--shadow\`                 | 0 1px 2px rgba(13,43,32,.05), 0 12px 32px rgba(13,43,32,.08) | 0 1px 2px rgba(0,0,0,.3), 0 16px 40px rgba(0,0,0,.35) |



Other 9 themes (bg / card / ink / ink2 / primary / secondary / accent — light; dark variants in the prototype's \`static THEMES\`): Ocean Commerce, Sunset Market, Botanical, Luxury Editorial, Monochrome, Berry Pop, Indigo Tech, Citrus, High Contrast. Copy the exact hex arrays from \`Component.THEMES\` in the prototype into \`themes.ts\`.



Radii: pills 999px; buttons/inputs 12–14px; cards 18–24px; hero/collection images 22–28px. Heights: inputs 44–52px; primary CTA 52–56px. Section padding \`clamp(56px,8vw,112px)\` top, page gutter \`clamp(16px,4vw,56px)\`, content max 1440px. Product grid \`repeat(auto-fill,minmax(240px,1fr))\`, gap 28/18px.



Icons: Iconly (light + bold) — \`iconly.js\` in the bundle has every glyph used; port to an \`\<Icon name>\` component (inline SVG).



\##**&#x20;8. Data model (Supabase, abbreviated)**



\`stores\` (single row now, multi-tenant-ready: every table has \`store_id\`), \`store_settings\` (jsonb by section, versioned), \`integrations\` (provider, kind, config jsonb, \`secret\` via pgsodium/Vault, status, last_tested_at), \`profiles\` (user_id, name, phone, group, avatar jsonb, birthday, blocked), \`addresses\`, \`categories\` (parent_id, slug, nav_label, description, cover, filter_attrs text[], status, sort), \`products\`, \`product_images\`, \`variants\` (sku, colour, option, stock, barcode), \`tier_prices\` (product_id, group, price), \`bundles\`, \`bundle_items\`, \`inventory_movements\` (immutable), \`carts\`, \`cart_items\`, \`orders\` (currency, totals jsonb snapshot, status, payment_status, shipping_method, courier, tracking_no, trx_id, sender_no), \`order_items\`, \`order_events\`, \`payments\`, \`refunds\`, \`documents\` (type, number, ref_document_id, seller_snapshot jsonb, status), \`number_sequences\`, \`coupons\`, \`coupon_redemptions\`, \`promotions\`, \`bogo_offers\`, \`flash_deals\`, \`gift_cards\`, \`gift_card_events\`, \`loyalty_ledger\`, \`reviews\`, \`stock_alerts\`, \`wishlists\`, \`messages\`, \`newsletter_subscribers\`, \`broadcasts\`, \`automation_flows\`, \`blocks\` (homepage/storefront blocks), \`posts\`, \`pages\`, \`events\`, \`event_deliveries\`, \`tracking_destinations\`, \`dsr_requests\`, \`roles\`, \`role_permissions\`, \`staff\`, \`access_log\`, \`audit_log\`, \`pos_registers\`, \`pos_sessions\`, \`pos_cash_moves\`, \`pos_held_carts\`, \`notifications_read\`.

Postgres functions: \`price_bag(cart jsonb)\` mirror of the TS pure function (server is source of truth), \`allocate_document_number(type)\`, \`has_permission(uid, key)\`. Cron: hourly automations, daily 03:00 loyalty rewards, every-minute tracking dispatcher, nightly retention purge.



\##**&#x20;9. Build phases**



1\. Scaffold, theming engine (10 themes, SSR attribute), settings store, provider registry + ImageKit/SMTP adapters, auth, RLS, roles/permissions, admin shell.

2\. Catalogue: categories (nested), products/variants/images, inventory ledger, storefront home/shop/PDP.

3\. Cart & checkout: \`priceBag\`, promotions, coupons, BOGO, bundles, shipping/tax, gift cards, points, payments (COD, manual, Stripe, SSLCommerz), confirmation, tracking page.

4\. Orders ops: state machine, verification, dispatch, refunds, documents/numbering, abandoned carts, notifications.

5\. Customers, loyalty, messages, account area, avatars, reviews.

6\. Marketing suite + storefront blocks + blog + merchandising.

7\. Analytics/tracking pipeline + pixels + consent.

8\. POS.

9\. Documentation module, audit/access logs, e2e test pass at 360/768/1280/1920, Lighthouse ≥ 90 mobile.



\##**&#x20;10. Files in this bundle**



\- \`Bazooka Bagz.dc.html\` — full interactive prototype (storefront + admin + POS). Use \`?screen=home|shop|pdp|cart|checkout|account|help|deals|blog|about|admin&tab=\<adminTab>\` to jump.

\- \`ProductCard.dc.html\` — shared product card.

\- \`Bazooka Design System.dc.html\` — tokens, type and component reference.

\- \`iconly.js\` — icon set used.

\- \`support.js\`, \`image-slot.js\` — prototype runtime only (do not port).
