# Premium Boutique Redesign

## Goal

Turn Zayunbon from a dense marketplace-style mall into a premium herbal boutique. The site should feel closer to a fashion/wellness edit shop than a discount product market: fewer products per screen, larger imagery, stronger collection storytelling, and a quieter checkout flow.

## Direction

Use a blend of fashion edit shop and wellness boutique:

- Keep the Zayunbon luxury herbal identity.
- Avoid crowded banners, dense category menus, and excessive discount messaging.
- Present products as curated collections.
- Keep purchase actions clear, but make the browsing experience feel intentional and premium.

## Scope For First Implementation

1. Home premium boutique structure
   - Replace the current product-heavy hero/panel emphasis with a larger brand mood section.
   - Add collection-led browsing sections:
     - Signature Collection
     - Recovery Edit
     - Gift Edit
     - Seasonal Ritual
   - Keep product data loaded from the existing products API.
   - Show fewer products per section with large image treatment and concise editorial copy.

2. Guest checkout
   - Allow non-logged-in users to go from product detail or cart to the order page.
   - OrderPage should support `user` being absent by leaving name/email blank and collecting order info from the form.
   - Keep member checkout working as-is.
   - Do not force login before payment.

3. Admin cleanup
   - Replace the current large admin sidebar with only pages that are usable in this project:
     - Dashboard
     - Product Management
     - New Product
     - Order Management
   - Remove inactive menu items such as member, statistics, point/settlement, store, coupon, policy/info, customer support unless pages are actually implemented.
   - Add an Order Management page using the existing orders API.
   - Keep ProductCreatePage and ProductManagePage.

## Admin Page Behavior

The dashboard should act as a concise control room, not a fake enterprise dashboard. It should show:

- Product count or product management shortcut.
- Order management shortcut.
- A small premium-shop operations summary.
- No inactive buttons.

The new Order Management page should:

- Fetch orders from `/api/orders`.
- Show order number, customer/recipient, status, payment status, total amount, and created date.
- Support a simple empty/error state.
- Allow returning to the admin dashboard.

## Guest Checkout Data Flow

Existing behavior:

- `openOrderPage` blocks guests and redirects to login.

New behavior:

- `openOrderPage` normalizes checkout items for both members and guests.
- Guest cart items remain in memory as they do now.
- `OrderPage` receives `user={null}` and renders blank fields.
- PortOne payment request uses form-entered name, phone, email, and address.

## UI Rules

- No crowded top banners.
- No popup events.
- No many-column product grid.
- Use large sections, strong spacing, and editorial labels.
- Product cards should feel like collection items, not warehouse listings.
- Keep existing brand colors, but make the home feel calmer and more refined.

## Testing

Client tests should cover:

- Home includes premium boutique collection sections.
- Guest checkout is allowed from product/cart flow.
- Admin sidebar only includes active pages.
- Admin order management route/page exists.
- Existing cart, product, order, and PortOne tests continue passing.

Server tests can remain unchanged for first pass because the orders API already exists.

## Out Of Scope For First Implementation

- Full order lookup for guests by phone/order number.
- Customer support/FAQ page.
- Gift wrapping option.
- Real collection/category management in the database.
- Payment server verification.

These should be handled after the first premium boutique pass is stable.
