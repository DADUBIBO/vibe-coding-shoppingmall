# Product Detail Page Design

## Goal

Make product cards on the home page open a product detail view. The detail page should use the selected product's real name, image, price, category, and description in the purchase area, then present a long promotional product-detail layout inspired by the provided reference image.

## Approach

Use the app's existing state-based navigation instead of adding a router. `App.jsx` will keep a `selectedProduct` value and switch to a `product-detail` page when `HomePage` reports a product click.

## Detail Page Structure

- Top navigation with the Jaunbon brand and a back button.
- Product summary area with a large image, product metadata, price, quantity control, and purchase/cart buttons.
- Long detail content with event, gift, ingredient, care, usage, and origin/story sections.
- Responsive layout that collapses the summary area and long content cleanly on mobile.

## Data Flow

`HomePage` normalizes products for display and passes the selected normalized product to `App.jsx`. `App.jsx` renders `ProductDetailPage` with that product. If no product is selected, the detail page will show a fallback empty state and let the user go back home.

## Testing

Run the client build after implementation. If possible, run lint as a secondary check.
