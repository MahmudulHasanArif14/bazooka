# MASTER DESIGN PROMPT — BAZOOKA BAGZ ECOMMERCE PLATFORM

## 1. Project Overview

Design a complete, premium, modern and fully responsive ecommerce website and administration dashboard for a fashion accessories brand called **BAZOOKA BAGZ**.

I have provided **three design reference files**. Study all three carefully before starting the design.

### How to use the references

- Use the supplied **hero reference image as the primary inspiration for the homepage hero section**. Pay close attention to its layout, image composition, typography, text placement, visual hierarchy, spacing and overall presentation.
- Study the other two reference files for additional inspiration, including product presentation, navigation, cards, typography, layouts, spacing and interaction patterns.
- Combine the strongest design elements into one coherent ecommerce experience.
- The final design should feel inspired by the references, not like a generic ecommerce template.
- Do not copy unrelated brand names, logos, products or text from the references.

**Important: Do not impose a predefined colour palette, font family or visual template.** Extract the colour combination, typography, visual language, design characteristics and aesthetic directly from the supplied reference files. Maintain visual consistency throughout the entire website and admin dashboard.

The result should look like a professionally designed, premium international fashion accessories ecommerce brand.

## 2. Brand and Product Direction

Brand name: **BAZOOKA BAGZ**

Main products:

1. Backpacks
2. Purses
3. Shoulder bags
4. Carry bags
5. Mobile phone cases

Future product expansion may include other fashion accessories, lifestyle products and related items.

Build the category system dynamically so that new product categories can be created from the admin dashboard without changing the frontend design.

The product imagery should be a major visual focus. Give bags and accessories enough space to look attractive, detailed and premium.

Use realistic, consistent product photography or high-quality visual placeholders. Do not use unrelated product imagery.

---

# PART A — CUSTOMER STOREFRONT

## 3. Global Website Layout

Design a consistent global layout containing:

- Announcement bar.
- Responsive navigation header.
- Brand logo.
- Main navigation.
- Search button.
- Account button.
- Wishlist button with item count.
- Shopping bag/cart button with item count.
- Dark/light mode switch.
- Mobile navigation menu.
- Footer with newsletter subscription, useful links, contact information and social media links.

The header should feel polished and remain easy to use while scrolling.

The navigation should support dynamically managed categories and menu links.

### Dark and Light Mode

This is a mandatory feature.

Design both complete UI modes:

- Light mode.
- Dark mode.

Include a visible theme-switch button in the desktop header, mobile navigation and customer account interface.

The theme should update consistently across every storefront page, including product pages, forms, drawers, dialogs, checkout and footer.

The selected theme should persist between sessions.

Do not simply invert colours. Both modes must look intentionally designed, readable and visually balanced.

Also design the admin dashboard in both light and dark modes.

---

## 4. Homepage (`/`)

Design a visually impressive homepage that follows the hero reference.

### 4.1 Hero Section

This is one of the most important sections.

Use the supplied hero reference image as the primary layout and visual reference.

Requirements:

- Large, high-quality fashion product hero image.
- Strong editorial-style composition.
- Prominent headline.
- Supporting description.
- Primary shopping CTA.
- Secondary CTA where appropriate.
- Elegant text placement.
- Attractive responsive layout for desktop and mobile.

### Dynamic Background Text

The hero should include the large background or decorative text seen in the reference.

This text must be dynamically configurable through the admin dashboard.

The admin should be able to:

- Change the background text.
- Change the main headline.
- Change the subtitle.
- Change the supporting description.
- Change CTA text and destination.
- Upload or replace the hero image.
- Choose the active hero banner.
- Configure multiple slides if the design uses a carousel.
- Configure animation or text transition settings.
- Preview the hero before publishing.

The visual design must support these changes without breaking the hero layout.

Do not hardcode the background text into the design.

### 4.2 Homepage Sections

Include these sections in the following general order:

**Shop by Category**

A visually attractive category section featuring:

- Backpacks
- Purses
- Shoulder Bags
- Carry Bags
- Mobile Cases

Categories should be managed from the admin dashboard. Do not hardcode the available categories.

**Best Sellers**

- Premium product cards.
- Product images.
- Product name.
- Price.
- Compare-at price where applicable.
- Rating.
- Wishlist button.
- Quick Add to Cart.
- View Product action.
- Sale badge where applicable.

**Promotional Banner**

A large promotional section for new offers, seasonal campaigns and special collections.

Its content, image, link, CTA and visibility should be controlled through the admin dashboard.

**New Arrivals**

Show recently added active products.

**All Products**

Display a product grid with a link to the complete catalogue.

**Brand/Editorial Section**

An image-led lifestyle section that communicates the brand identity and showcases how the products fit into everyday life.

**Newsletter Subscription**

A clean signup section connected to the newsletter system.

**Customer Reviews/Testimonials**

Display selected customer feedback.

**Footer**

Include navigation links, customer support, policies, newsletter signup and social links.

All homepage sections should be configurable from the admin dashboard. Admins should be able to change their content, visibility, images and display order.

---

## 5. Collection Pages

Create collection pages with an attractive collection hero, introduction, product count and product grid.

### Collection visibility rules

For the designated men/unisex collection:

- Show products where `gender IN ('men', 'unisex')`.
- Hide products where gender is `women` or `none`.

Design:

- Collection hero image or banner.
- Editable collection headline and description.
- Product count.
- Responsive product grid.
- Sorting controls where appropriate.
- Product cards with consistent interactions.
- Empty state if no products exist.

The collection page should feel like a curated shopping experience rather than a basic database listing.

---

## 6. All Products Page (`/products`)

This page displays every active product regardless of gender.

It must include products with:

- `men`
- `women`
- `unisex`
- `none`

Requirements:

- Responsive product grid.
- Pagination: 12 products per page.
- Sort options:
  - Newest
  - Price: Low to High
  - Price: High to Low
- Category filter using `?category=slug`.
- Filters must remain selected when navigating between pages.
- Preserve sorting and category parameters across pagination.

Special states:

- Invalid category: show a clear **Category not found** page.
- Page 999 or another page with no products: show **No more products on this page**, with a link back to page 1.
- No matching products: show a helpful empty state with a clear filter-reset action.

Include a responsive filter drawer on mobile and a suitable filter sidebar or toolbar on desktop.

---

## 7. Category-Specific Product Pages

Create category-specific product listing pages using the same product grid and filtering system.

Examples:

- `/category/backpacks`
- `/category/purses`
- `/category/shoulder-bags`
- `/category/carry-bags`
- `/category/mobile-cases`

Category names and URLs must be dynamic and managed through the admin dashboard.

---

## 8. Product Detail Page (`/products/[slug]`)

Design a complete, premium product detail experience.

### Product image gallery

- Multiple product images.
- Large main image.
- Thumbnail navigation.
- Image zoom or full-screen viewing.
- Colour-tagged images and variants.
- Smooth image transitions.

### Product information

- Product name.
- Brand.
- Price.
- Compare-at price with strikethrough.
- Discount indication.
- Short description.
- Full description.
- SKU.
- Stock availability.
- Available quantity.

### Variant selection

Support different variant types depending on the product:

- Colour selection.
- Size selection for bags where relevant.
- Phone model selection for mobile cases.
- Other configurable options in the future.

Show the selected variant clearly.

Disable unavailable variants and display their stock status appropriately.

### Shopping actions

- Quantity selector.
- Add to Cart button.
- Loading state.
- Success feedback.
- Wishlist button with an animation.
- Share product action.

### Additional sections

- Product description and specifications.
- Shipping information.
- Return information.
- Product reviews.
- Related products.
- Recently viewed products.

Include Breadcrumb JSON-LD support in the page design/implementation specification.

---

## 9. Reviews System

Design a complete reviews experience.

### Product review section

Include:

- Average rating card.
- Rating distribution bars.
- Total number of reviews.
- Reviewer avatar or gradient initials.
- Verified purchase badge.
- Star ratings.
- Review title and text.
- Review images.
- Review image lightbox.
- Admin replies with a **BAZOKA BAGS Team** badge.
- See All Reviews expandable section.

### Review lightbox

- ESC key closes the lightbox.
- Backdrop blur.
- Body scrolling disabled while open.
- Clear close control.
- Responsive image viewing.

### Review form

Only logged-in customers who are eligible to review should see the review form.

Fields:

- Star rating.
- Review title.
- Comment.
- Image upload.

Reviews require admin approval before appearing publicly.

Show appropriate states:

- Review awaiting approval.
- Your review is published.
- Already reviewed.
- Not logged in: show a sign-in CTA.
- No reviews yet: show a friendly empty state.

---

## 10. Shopping Cart (`/cart`) and Cart Drawer

Create both a slide-out cart drawer and a full cart page.

### Cart drawer

- Slides out from the navbar.
- Product thumbnail.
- Product name.
- Selected variant.
- Quantity controls.
- Item price.
- Remove button.
- Subtotal.
- Checkout CTA.
- View Cart CTA.

### Cart page

- Product image.
- Product name.
- Variant details.
- Quantity selector.
- Unit price.
- Line total.
- Remove item button.
- Subtotal.
- Shipping cost.
- Discount.
- Final total.
- Coupon input.
- Continue Shopping action.
- Proceed to Checkout action.

### Additional states

- Empty cart with a shopping CTA.
- Updating quantity.
- Removing item.
- Applying coupon.
- Invalid coupon.
- Successful coupon.
- Out-of-stock or insufficient stock.
- Loading state.

The interface should provide immediate feedback using optimistic UI updates.

The implementation specification should support these server actions:

- `addToCart`
- `updateCartItem`
- `removeFromCart`

---

## 11. Checkout (`/checkout`)

Create a clean, trustworthy and conversion-focused checkout experience.

### Shipping information

- Full name.
- Phone number.
- Email.
- Address.
- City.
- Postal code.

Include saved-address autofill for returning customers.

### Order summary

- Product image.
- Product name.
- Selected variant.
- Quantity.
- Item price.
- Subtotal.
- Shipping.
- Discount.
- Total.

### Payment methods

- Cash on Delivery.
- bKash or other configured payment methods.

Only show payment methods enabled by the administrator.

### Checkout behaviour

- Validate all required fields.
- Validate stock before placing an order.
- Preserve cart information when appropriate.
- Display clear validation errors.
- Show order-processing/loading state.
- Prevent accidental duplicate submissions.
- Display successful order confirmation.

After successful checkout, redirect to:

`/account/orders/[id]`

---

## 12. Wishlist (`/wishlist`)

Design:

- Saved product grid.
- Product image.
- Product name.
- Price.
- Remove from Wishlist button.
- Add to Cart button.
- Empty wishlist state with a shopping CTA.

Wishlist items must persist across sessions for logged-in customers.

---

## 13. Search Experience

Design a global search dialog accessible from the navigation header.

Include:

- Search input.
- Search suggestions.
- Recent searches.
- Popular categories.
- Matching products.
- Product thumbnails.
- Search results count.

Search results page:

`/search?q=...`

Search must match:

- Product name.
- Brand.
- Description.

Search includes all genders: men, women, unisex and none.

Design states for:

- Loading.
- No results.
- Matching products.
- Empty search input.

---

## 14. Customer Account (`/account/*`)

Create a complete customer account area.

### Account Dashboard

- Welcome message.
- Customer information.
- Quick statistics.
- Recent orders.
- Wishlist shortcut.
- Address shortcut.

### Orders

- Order list.
- Order status.
- Order date.
- Order total.
- Filter by status.

### Order Details

- Order information.
- Itemised products.
- Shipping address.
- Payment method.
- Order status timeline.
- Tracking information when available.
- Invoice or receipt view.

### Addresses

- Add address.
- Edit address.
- Delete address.
- Set default address.

### Profile

- Name.
- Email.
- Phone.
- Password management.

### Wishlist

Display the customer's saved products.

---

## 15. Authentication Pages

Design the following pages:

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`

Support:

- Email and password.
- Google sign-in.
- Email verification.
- Password reset.

Use a consistent branded layout across all authentication pages.

Include:

- Form validation.
- Loading states.
- Error states.
- Success confirmation.
- Password visibility toggle.
- Clear navigation between login and registration.

---

## 16. Additional Store Pages

Create:

- `/contact`
- `/faq`
- `/shipping`
- `/returns`
- `/privacy`

### Contact page

- Contact form.
- Contact information.
- Social links.
- Support details.

### FAQ page

- Searchable questions.
- Expandable accordion sections.
- Categories.

### Shipping and Returns

Well-structured policy layouts that are easy to read on mobile.

---

## 17. Newsletter

Design a newsletter signup section in the homepage and footer.

Include:

- Email input.
- Subscribe button.
- Loading state.
- Success message.
- Invalid email state.
- Already subscribed state.

The signup should connect to a `newsletter_subscribers` database table.

---

## 18. Chat Support

Include a floating Tawk.to customer support widget throughout the storefront.

It should be configurable so that it can be hidden on selected pages such as checkout or account-sensitive screens.

When a customer is logged in, support identity information should be passed to the widget where supported.

Design the chat bubble so that it does not obstruct other mobile controls.

---

## 19. Floating Shop Button

Create a floating Shop Now button that appears after the customer scrolls down.

Requirements:

- Fixed position.
- Smooth appearance and disappearance.
- Links to the product catalogue.
- Does not cover important content.
- Responsive desktop and mobile positioning.

---

# PART B — COMPLETE ADMIN DASHBOARD

## 20. Admin Dashboard Design

Create a separate, professional administration interface at:

`/admin`

The dashboard should feel like a complete ecommerce management platform.

It must be easy to operate, visually organised and responsive.

### Main admin layout

Include:

- Collapsible sidebar.
- Top navigation.
- Global admin search.
- Notifications.
- Admin profile menu.
- Dark/light mode switch.
- Breadcrumb navigation.
- Main content area.
- Responsive mobile navigation.

The sidebar should clearly group related management sections.

Design both desktop and mobile admin layouts.

---

## 21. Admin Dashboard (`/admin`)

Include:

### Key statistics

- Total revenue.
- Total orders.
- Total customers.
- Total products.
- Low-stock products.
- Pending orders.
- New customers.

### Revenue analytics

- Revenue over time chart.
- Date-range selector.
- Comparison with previous period where data is available.

### Dashboard sections

- Recent orders.
- Top-selling products.
- Best-performing categories.
- Low-stock alerts.
- Pending reviews.
- Recent customer activity.

Use meaningful charts, readable labels and realistic sample data.

---

## 22. Product Management (`/admin/products`)

Design a complete product-management interface.

### Product listing

A professional table containing:

- Product image.
- Product name.
- SKU.
- Category.
- Gender/store section.
- Price.
- Stock.
- Status.
- Created date.
- Actions.

Features:

- Search.
- Filters by category.
- Filters by gender.
- Filters by active/inactive status.
- Sorting.
- Pagination.
- Bulk selection.
- Bulk actions.

### Create Product

`/admin/products/new`

### Edit Product

`/admin/products/[id]/edit`

Product form fields:

- Product name.
- Auto-generated slug.
- Category.
- Store section/gender:
  - Men
  - Women
  - Unisex
  - Standalone
- Brand.
- SKU prefix.
- Short description.
- Full description.
- Base price.
- Compare-at price.
- Cost price.
- Stock management.
- Product images.
- Primary image selection.
- Colour-tagged images.
- Variants.
- Featured toggle.
- Active toggle.

### Image management

- Multiple image uploads.
- Image preview.
- Drag-and-drop upload.
- Reorder images.
- Set primary image.
- Delete image.
- Add colour tags.

### Variant management

Include:

- Manual variant creation.
- Bulk variant generator.
- Colour and size/model selection.
- Variant-specific SKU.
- Variant-specific price where applicable.
- Variant-specific stock quantity.
- Duplicate prevention.

Bulk generator:

Enter N colours × M models and automatically generate N × M variants.

Include quick-add phone model lists for popular iPhone and Samsung models, while allowing custom models to be added.

### Product deletion

Design confirmation dialogs for soft delete and permanent delete.

---

## 23. Category Management (`/admin/categories`)

Create a category management interface.

Administrators can:

- Create category.
- Edit category.
- Delete category.
- Upload category image.
- Set category name.
- Configure slug.
- Configure display order.
- Activate/deactivate category.
- Preview category presentation.

Categories must be dynamic.

New categories should become available in the relevant storefront menus and product forms.

---

## 24. Order Management (`/admin/orders`)

Create a complete order-management interface.

### Order list

Columns:

- Order ID.
- Customer.
- Order date.
- Total.
- Payment method.
- Payment status.
- Fulfilment status.
- Actions.

### Order filters

- Pending.
- Processing.
- Shipped.
- Delivered.
- Cancelled.

Also support search by order ID, customer name, email or phone.

### Order detail

Show:

- Customer information.
- Shipping address.
- Ordered items.
- Product variants.
- Quantity.
- Payment information.
- Shipping details.
- Order total.
- Order timeline.

### Admin actions

- Update order status.
- Add internal order notes.
- Add tracking number.
- Send status notification.
- Print invoice.
- Cancel order where permitted.

Order status changes should display a clear confirmation and feedback state.

---

## 25. Customer Management (`/admin/customers`)

Design:

### Customer listing

- Name.
- Email.
- Phone.
- Total orders.
- Total spent.
- Registration date.

### Customer detail

- Customer profile.
- Order history.
- Addresses.
- Account details.
- Total spending.
- Customer activity.

Include search, sorting and filters.

---

## 26. Review Management (`/admin/reviews`)

Create:

- All reviews.
- Pending reviews.
- Approved reviews.
- Rejected reviews.

Admin actions:

- Approve.
- Reject.
- Delete.
- Reply to review.
- Edit reply.
- Toggle reply visibility.

Public replies should display a **BAZOKA BAGS Team** badge.

Make pending reviews easy to identify.

---

## 27. Coupon Management (`/admin/coupons`)

Design a complete discount-code management interface.

Coupon types:

- Percentage discount.
- Fixed amount discount.
- Free shipping.

Coupon conditions:

- Minimum order value.
- Maximum number of uses.
- Expiry date.
- Active/inactive status.

Include:

- Create coupon.
- Edit coupon.
- Delete coupon.
- Copy coupon code.
- Usage statistics.
- Discount validation preview.

---

## 28. Banner and Promotion Management (`/admin/banners`)

This is an important feature.

Create a dedicated interface to manage homepage banners, hero campaigns, promotional images and offers.

Admin should be able to:

- Upload banner image.
- Preview banner.
- Add campaign name.
- Add headline.
- Add supporting text.
- Add CTA text.
- Add destination URL.
- Select display location.
- Set display order.
- Activate/deactivate.
- Schedule start date and end date.
- Select whether it appears on desktop, mobile or both.

### Announcement bar manager

Allow admins to create and manage announcement messages.

Examples:

- New collection available.
- Limited-time discount.
- Free shipping offer.
- Seasonal promotion.

Include:

- Message text.
- Optional link.
- Background and text appearance controls based on the store's design system.
- Active/inactive toggle.
- Scheduling.
- Display priority.
- Optional dismissible setting.

### Offer and campaign manager

Allow admins to create promotional campaigns with:

- Campaign name.
- Offer description.
- Banner image.
- Coupon connection.
- Start date.
- End date.
- CTA.
- Destination page.
- Active status.

The storefront should automatically display active campaigns according to their configuration.

---

## 29. Store Appearance and Homepage Customisation (`/admin/appearance`)

Create a visual store customisation interface.

The administrator should be able to manage the storefront without needing a developer for ordinary content changes.

Include:

### Theme settings

- Dark mode.
- Light mode.
- Default visitor theme.
- Theme preview.

### Homepage builder

Allow admins to:

- Enable or disable homepage sections.
- Reorder sections.
- Edit section headings.
- Edit section descriptions.
- Change section images.
- Choose products for featured sections.
- Select categories.
- Manage promotional content.
- Preview desktop and mobile layouts.

### Hero customisation

- Hero image.
- Background text.
- Main headline.
- Description.
- CTA labels.
- CTA links.
- Text alignment.
- Banner visibility.
- Slide order.
- Preview.

### Header and footer customisation

- Logo.
- Navigation menu.
- Footer links.
- Social links.
- Contact details.
- Newsletter visibility.

Changes should have a preview-before-publish workflow.

---

## 30. Store Settings (`/admin/settings`)

Create settings sections for:

### General

- Store name.
- Store logo.
- Store contact email.
- Phone.
- Business address.
- Currency.
- Time zone.

### Social links

- Instagram.
- Facebook.
- TikTok.
- Pinterest.
- Other configurable social profiles.

### Payment settings

- Cash on Delivery toggle.
- bKash toggle.
- Other supported payment method toggles.
- Payment instructions.

Only configured payment methods should appear in checkout.

### Email templates

Design an interface to preview and manage:

- Order confirmation.
- Order status update.
- Shipping notification.
- Password reset.
- Account verification.
- Other transactional notifications.

Do not expose secret credentials in the UI.

---

# PART C — ADDITIONAL ADMIN FEATURES

## 31. Staff and Permission Management (`/admin/staff`)

This is required.

Design a staff-management area where the store owner can add and manage team members.

Include:

- Staff list.
- Name.
- Email.
- Role.
- Account status.
- Last active.
- Invite staff member.
- Edit staff member.
- Suspend or reactivate staff member.
- Remove staff member.

### Role-based permissions

Design roles such as:

- Owner.
- Administrator.
- Product Manager.
- Order Manager.
- Customer Support.
- Marketing Manager.
- Reviewer/Content Moderator.

Create a permission matrix so the store owner can control which areas each staff member can access.

Permissions should cover:

- Dashboard.
- Products.
- Categories.
- Orders.
- Customers.
- Reviews.
- Coupons.
- Banners.
- Appearance.
- Staff.
- Settings.

Sensitive settings and staff permissions should be restricted to authorised roles.

---

## 32. Inventory Management (`/admin/inventory`)

Add a dedicated inventory interface.

Include:

- Product stock overview.
- Variant-level stock.
- Low-stock alerts.
- Out-of-stock products.
- Stock adjustment.
- Stock movement history.
- Manual stock update.
- Inventory search and filters.

Display clear stock status indicators.

Design confirmation dialogs for stock adjustments.

---

## 33. Shipping Management (`/admin/shipping`)

Create a shipping configuration area.

Include:

- Shipping methods.
- Shipping zones.
- Shipping rates.
- Free shipping conditions.
- Flat-rate shipping.
- Order shipping information.
- Delivery estimates.
- Tracking configuration.

Allow shipping settings to be managed independently of product management.

---

## 34. Analytics and Reports (`/admin/analytics`)

Create a complete analytics interface.

Include:

- Revenue.
- Orders.
- Average order value.
- Product performance.
- Best-selling categories.
- Customer growth.
- Sales over time.
- Coupon performance.
- Inventory performance.

Provide date-range filters and export actions where appropriate.

---

## 35. Website Content Management (`/admin/content`)

Create a CMS interface to manage:

- FAQ content.
- Contact page content.
- Shipping policy.
- Returns policy.
- Privacy policy.
- Other static information pages.
- SEO page titles and descriptions.

Allow admins to edit content without changing application code.

---

## 36. Notifications and Activity Log

### Notifications

Design an admin notification centre for:

- New orders.
- Low stock.
- New customers.
- Pending reviews.
- Failed or attention-required operations.

### Activity log

Display important administrative actions:

- Product created or updated.
- Order status changed.
- Coupon created.
- Banner published.
- Staff permissions changed.
- Settings updated.

Include timestamp, staff member and action details.

---

# PART D — UX, INTERACTIONS AND QUALITY REQUIREMENTS

## 37. Responsive Design

Design every page for:

- Desktop.
- Tablet.
- Mobile.

Mobile must be treated as a first-class experience, not simply a compressed desktop layout.

Pay special attention to:

- Navigation.
- Product galleries.
- Product grids.
- Filters.
- Cart drawer.
- Checkout forms.
- Admin tables.
- Admin sidebar.
- Dialogs and modals.

Use appropriate mobile interaction patterns such as drawers, accordions and bottom sheets where useful.

Avoid horizontal scrolling and overlapping elements.

## 38. Micro-interactions

Make the site feel smooth and polished.

Include:

- Smooth navigation transitions.
- Button hover states.
- Product card interactions.
- Wishlist heart animation.
- Cart drawer animation.
- Search dialog animation.
- Product image transitions.
- Filter drawer animation.
- Toast notifications.
- Accordion transitions.
- Theme switching transition.
- Loading indicators.

Animations should be purposeful, subtle and performant.

Respect reduced-motion preferences.

## 39. Complete UI States

Do not design only the ideal successful state.

For important components and pages, create:

- Loading state.
- Skeleton state.
- Empty state.
- Error state.
- Success state.
- Disabled state.
- Validation state.
- Confirmation state.

Pay particular attention to forms, cart, checkout, product availability, account pages and the admin dashboard.

## 40. Accessibility

Ensure:

- Readable text.
- Sufficient contrast in both themes.
- Clear focus indicators.
- Keyboard-accessible menus and dialogs.
- Accessible form labels.
- Meaningful image alt text.
- Proper button labels.
- Clear validation feedback.
- Appropriate touch target sizes.

## 41. Design System and Reusable Components

First inspect the three supplied design references and establish a cohesive design system from them.

Create reusable components for:

- Buttons.
- Inputs.
- Dropdowns.
- Selectors.
- Product cards.
- Category cards.
- Product galleries.
- Badges.
- Navigation.
- Drawers.
- Dialogs.
- Toasts.
- Tables.
- Pagination.
- Filters.
- Form sections.
- Empty states.
- Loading skeletons.
- Charts.
- Admin cards.

Maintain consistent spacing, typography, border treatments, radii, shadows and interaction behaviour throughout the application.

The storefront and admin dashboard should look like parts of the same product ecosystem.

---

# PART E — EXPECTED DESIGN DELIVERABLES

## 42. Design the Complete Experience

Do not stop after designing the homepage.

I need a complete, connected ecommerce UI covering:

1. Homepage.
2. Collection pages.
3. All Products page.
4. Category listing pages.
5. Product detail page.
6. Search dialog and results.
7. Cart drawer.
8. Full cart page.
9. Checkout.
10. Order confirmation.
11. Wishlist.
12. Customer dashboard.
13. Customer orders and order details.
14. Customer addresses.
15. Customer profile.
16. Login.
17. Registration.
18. Forgot password.
19. Reset password.
20. Contact.
21. FAQ.
22. Shipping policy.
23. Returns policy.
24. Privacy policy.
25. Admin dashboard.
26. Admin product listing.
27. Create/edit product.
28. Category management.
29. Order management.
30. Order details.
31. Customer management.
32. Review moderation.
33. Coupon management.
34. Banner and offer management.
35. Store appearance customisation.
36. Staff and permissions.
37. Inventory.
38. Shipping settings.
39. Analytics.
40. Website content management.
41. Notifications and activity log.
42. General store settings.

Include desktop and mobile versions of the important screens.

## 43. Prototype Interactions

Where the design tool supports interactive prototypes, connect the screens so that the main shopping journeys work.

Demonstrate these flows:

### Customer shopping journey

Homepage → Category → Product → Select Variant → Add to Cart → Cart Drawer → Checkout → Order Confirmation.

### Returning customer journey

Login → Account Dashboard → Orders → Order Details → Track Order.

### Wishlist journey

Product → Add to Wishlist → Wishlist → Add to Cart.

### Admin product journey

Admin Dashboard → Products → Create Product → Add Images → Generate Variants → Save Product → Product Listing.

### Admin promotion journey

Admin Dashboard → Banners → Create Offer → Upload Image → Set Schedule → Preview → Publish.

### Admin store customisation journey

Admin Dashboard → Appearance → Edit Hero Background Text → Change Hero Image → Preview → Publish.

### Admin staff journey

Admin Dashboard → Staff → Invite Staff → Assign Role → Configure Permissions.

## 44. Final Design Quality

The result must feel like a genuine, premium ecommerce brand rather than a generic dashboard template.

Prioritise:

- Product imagery.
- Strong visual hierarchy.
- Editorial-style homepage presentation.
- Beautiful product cards.
- Intuitive navigation.
- Easy shopping journeys.
- Consistent layouts.
- Smooth interactions.
- Responsive experiences.
- Complete dark and light mode designs.
- A powerful but easy-to-use admin dashboard.

The website should be visually impressive, but usability and maintainability are equally important.

**Final instruction:** Study all three supplied design reference files before designing. Use the hero reference as the primary inspiration for the homepage hero. Derive the design language from the references rather than introducing an unrelated visual template. Build the entire BAZOKA BAGS ecommerce experience as one consistent design system, with a fully customisable storefront and comprehensive administration dashboard.
