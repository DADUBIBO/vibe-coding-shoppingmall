# Product Detail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Home product cards open a product detail page with a commerce summary and long promotional detail content.

**Architecture:** Keep the current state-based page switching in `App.jsx`. Normalize product data in `HomePage.jsx`, pass the selected product upward, and render a focused `ProductDetailPage.jsx` component with CSS in `styles.css`.

**Tech Stack:** React 19, Vite, plain CSS.

---

### Task 1: Wire Product Selection

**Files:**
- Modify: `client/src/App.jsx`
- Modify: `client/src/components/HomePage.jsx`

- [ ] Add `selectedProduct` state in `App.jsx`.
- [ ] Add an `onProductClick` prop to `HomePage`.
- [ ] Make each product card a button that passes the normalized product to `onProductClick`.
- [ ] Add keyboard and focus-friendly card styling.

### Task 2: Create Detail Component

**Files:**
- Create: `client/src/components/ProductDetailPage.jsx`
- Modify: `client/src/App.jsx`

- [ ] Create a product detail component that accepts `product` and `onBack`.
- [ ] Render fallback empty state if no product is selected.
- [ ] Render top purchase summary using product image, name, price, category, and description.
- [ ] Add quantity controls and static action buttons.
- [ ] Add long promotional sections modeled after the supplied reference image.

### Task 3: Add Detail Page Styles

**Files:**
- Modify: `client/src/styles.css`

- [ ] Add desktop layout styles for the product summary and long detail content.
- [ ] Add mobile responsive rules so summary columns stack and content remains readable.
- [ ] Keep colors aligned with existing Jaunbon brown, gold, cream, and green accents.

### Task 4: Verify

**Files:**
- Test indirectly through build/lint.

- [ ] Run `npm run build` in `client`.
- [ ] Run `npm run lint` in `client`.
- [ ] Start the Vite dev server if verification requires browser review.
