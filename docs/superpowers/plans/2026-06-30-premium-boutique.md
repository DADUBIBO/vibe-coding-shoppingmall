# Premium Boutique Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first premium boutique pass: curated home collections, guest checkout, and a cleaned admin area with order management.

**Architecture:** Keep the existing React page-state routing pattern in `App.jsx`. Rework `HomePage.jsx` and CSS for premium collection browsing, update checkout routing in `App.jsx`, simplify `AdminPage.jsx`, and add a focused `OrderManagePage.jsx` that reads the existing `/api/orders` endpoint.

**Tech Stack:** React 19, Vite, Node test runner, existing Express/Mongoose order API.

---

### Task 1: Add Failing Client Tests

**Files:**
- Modify: `client/test/brand-ui.test.js`

- [ ] **Step 1: Write tests for the approved boutique/admin/guest behaviors**

Add assertions that:
- `HomePage.jsx` contains `premium-boutique`, `Signature Collection`, `Recovery Edit`, `Gift Edit`, and `Seasonal Ritual`.
- `App.jsx` no longer blocks guest checkout with `로그인 후 주문을 진행해주세요`.
- `App.jsx` imports/routes `OrderManagePage`.
- `AdminPage.jsx` only contains active sidebar labels: `대시보드`, `상품관리`, `새 상품`, `주문관리`.
- `AdminPage.jsx` does not contain inactive labels such as `회원`, `통계`, `쿠폰`, `정산`, `고객지원`.
- `OrderManagePage.jsx` exists and includes `/orders`, `주문관리`, `order-manage-table`, `payment.status`, and `order_status`.

- [ ] **Step 2: Run tests to verify RED**

Run: `node --test test\brand-ui.test.js` from `client`.

Expected: FAIL because the new boutique sections, guest checkout behavior, and order management page do not exist yet.

### Task 2: Implement Guest Checkout Routing

**Files:**
- Modify: `client/src/App.jsx`

- [ ] **Step 1: Remove the guest login block**

In `openOrderPage`, remove the branch that alerts `로그인 후 주문을 진행해주세요.`, sets page to `login`, and returns.

- [ ] **Step 2: Keep normal checkout item normalization**

Ensure `nextCheckoutItems` is created for both array cart checkout and single product checkout.

- [ ] **Step 3: Route guests to order page**

Keep `setCheckoutItems(nextCheckoutItems)`, `setCheckoutBackPage(page)`, and `setPage("order")` for both guests and members.

### Task 3: Implement Admin Cleanup And Order Management Route

**Files:**
- Modify: `client/src/App.jsx`
- Modify: `client/src/components/AdminPage.jsx`
- Create: `client/src/components/OrderManagePage.jsx`
- Modify: `client/src/styles.css`

- [ ] **Step 1: Add `OrderManagePage` route**

Import `OrderManagePage` in `App.jsx`. Add a branch for `page === "order-manage"` that renders `<OrderManagePage onBack={() => setPage("admin")} />`.

- [ ] **Step 2: Pass admin navigation callbacks**

Pass `onOrderManageClick={() => setPage("order-manage")}` and keep `onProductCreateClick`, `onProductManageClick`.

- [ ] **Step 3: Simplify admin sidebar**

Replace sidebar labels with `대시보드`, `상품관리`, `새 상품`, `주문관리`. Wire buttons to existing callbacks. Remove inactive menu labels.

- [ ] **Step 4: Create order management page**

Create `OrderManagePage.jsx` with:
- `useEffect` fetch to `${API_BASE_URL}/orders`
- loading, error, empty states
- table columns: 주문번호, 수령인, 결제, 주문상태, 금액, 주문일
- back button to admin dashboard

- [ ] **Step 5: Add minimal styles**

Add `.order-manage-shell`, `.order-manage-panel`, `.order-manage-table`, and state styles matching existing admin visuals.

### Task 4: Implement Premium Boutique Home

**Files:**
- Modify: `client/src/components/HomePage.jsx`
- Modify: `client/src/styles.css`

- [ ] **Step 1: Add collection data**

Add four editorial collections:
- Signature Collection
- Recovery Edit
- Gift Edit
- Seasonal Ritual

- [ ] **Step 2: Rework home markup**

Keep existing nav, auth actions, product fetching, and cart button. Replace the dense medicine panel emphasis with premium boutique sections:
- hero brand copy
- `brand-boutique-collections`
- `brand-boutique-product`
- `brand-boutique-note`

- [ ] **Step 3: Preserve product click behavior**

Collection/product cards must still call `onProductClick?.(product)` for available API products.

- [ ] **Step 4: Add responsive styling**

Add CSS for premium boutique sections while preserving existing mobile behavior.

### Task 5: Verify

**Files:**
- Test: `client/test/brand-ui.test.js`

- [ ] **Step 1: Run client UI tests**

Run: `node --test test\brand-ui.test.js` from `client`.

Expected: PASS.

- [ ] **Step 2: Run client build**

Run: `npm run build` from `client`.

Expected: PASS.

- [ ] **Step 3: Run client lint**

Run: `npm run lint` from `client`.

Expected: PASS.

- [ ] **Step 4: Confirm running localhost reflects new code**

Check the dev server port currently used by the browser and request the changed source module to verify the new classes and components are being served.
