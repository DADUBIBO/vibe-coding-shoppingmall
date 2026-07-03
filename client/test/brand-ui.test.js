import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("auth pages use the Zayunbon brand treatment", () => {
  const home = read("../src/components/HomePage.jsx");
  const login = read("../src/components/LoginPage.jsx");
  const signup = read("../src/components/SignupPage.jsx");

  for (const source of [home, login, signup]) {
    assert.match(source, /BrandMotifs/);
    assert.match(source, /자운본/);
    assert.match(source, /紫雲本/);
  }
});

test("shared styles include the subtle square background motif", () => {
  const styles = read("../src/styles.css");

  assert.match(styles, /\.brand-pattern-field/);
  assert.match(styles, /\.photo-motif/);
  assert.match(styles, /귀한 약재의 본질/);
});

test("home page uses the full Zayunbon landing layout", () => {
  const home = read("../src/components/HomePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(home, /brand-landing-nav/);
  assert.match(home, /brand-landing-hero/);
  assert.match(home, /brand-boutique-collections/);
  assert.match(home, /Signature Collection/);
  assert.match(home, /Recovery Edit/);
  assert.match(home, /Gift Edit/);
  assert.match(home, /Seasonal Ritual/);
  assert.match(styles, /\.brand-landing-hero/);
  assert.match(styles, /\.brand-boutique-collections/);
});

test("home page fetches product data for the medicine selection", () => {
  const home = read("../src/components/HomePage.jsx");

  assert.match(home, /useEffect/);
  assert.match(home, /const API_BASE_URL = import\.meta\.env\.VITE_API_BASE_URL \|\| "\/api"/);
  assert.match(home, /fetch\(`\$\{API_BASE_URL\}\/products`\)/);
  assert.match(home, /Array\.isArray\(data\.items\)/);
  assert.match(home, /fallbackHomeProducts/);
  assert.match(home, /displayProducts/);
});

test("home product cards show images, prices, and four item pagination", () => {
  const home = read("../src/components/HomePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(home, /boutiqueCollections/);
  assert.match(home, /featuredProducts/);
  assert.match(home, /product\.image\?\.url/);
  assert.match(home, /toLocaleString\("ko-KR"\)/);
  assert.match(home, /brand-boutique-product-image/);
  assert.match(home, /brand-boutique-product-price/);
  assert.match(styles, /\.brand-boutique-product-image/);
  assert.match(styles, /\.brand-boutique-product-price/);
  assert.doesNotMatch(home, /HOME_PRODUCTS_PER_PAGE/);
});

test("home page uses refined Korean boutique copy", () => {
  const home = read("../src/components/HomePage.jsx");

  assert.match(home, /많이 보이기보다 깊이 남기는 선택/);
  assert.match(home, /좋은 것은 서두르지 않고/);
  assert.match(home, /한 점의 기준/);
  assert.doesNotMatch(home, /Curated, not crowded/);
  assert.doesNotMatch(home, /Guest Checkout/);
});

test("home product cards open the product detail page", () => {
  const app = read("../src/App.jsx");
  const home = read("../src/components/HomePage.jsx");

  assert.match(app, /ProductDetailPage/);
  assert.match(app, /selectedProduct/);
  assert.match(app, /page === "product-detail"/);
  assert.match(home, /onProductClick/);
  assert.match(home, /brand-herb-card-button/);
  assert.match(home, /onClick=\{\(\) => onProductClick\?\.?\(product\)\}/);
});

test("product detail page follows the long commerce detail reference", () => {
  const productDetailPageUrl = new URL("../src/components/ProductDetailPage.jsx", import.meta.url);

  assert.equal(existsSync(productDetailPageUrl), true);

  const detail = read("../src/components/ProductDetailPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(detail, /상품 상세/);
  assert.match(detail, /detail-purchase-panel/);
  assert.match(detail, /detail-event-banner/);
  assert.match(detail, /detail-gift-section/);
  assert.match(detail, /detail-origin-grid/);
  assert.match(detail, /수량/);
  assert.match(detail, /장바구니/);
  assert.match(detail, /결제하기/);
  assert.match(styles, /\.product-detail-shell/);
  assert.match(styles, /\.detail-summary-grid/);
  assert.match(styles, /\.detail-story-section/);
  assert.match(styles, /@media \(max-width: 760px\)/);
});

test("product detail page presents premium brand copy instead of raw draft descriptions", () => {
  const detail = read("../src/components/ProductDetailPage.jsx");

  assert.match(detail, /buildPremiumProductDescription/);
  assert.match(detail, /시간을 들여 고른/);
  assert.match(detail, /자운본의 시선으로 다시 한번 살핀 뒤/);
  assert.doesNotMatch(detail, /product\?\.description \|\|/);
});

test("product detail cart button adds the selected quantity to the cart", () => {
  const app = read("../src/App.jsx");
  const detail = read("../src/components/ProductDetailPage.jsx");

  assert.match(app, /addProductToCart/);
  assert.match(app, /fetch\(`\$\{API_BASE_URL\}\/carts`\)/);
  assert.match(app, /method: existingCart \? "PATCH" : "POST"/);
  assert.match(app, /window\.alert\("장바구니에 상품을 담았습니다\."\)/);
  assert.doesNotMatch(
    app,
    /setCartItems\(normalizeCartItems\(savedCart, \[product, \.\.\.cartItems\]\)\);\s*setPage\("cart"\)/,
  );
  assert.match(detail, /onAddToCart/);
  assert.match(detail, /onClick=\{\(\) => onAddToCart\?\.?\(product, quantity\)\}/);
});

test("guest users can use an in-memory cart without being redirected to login", () => {
  const app = read("../src/App.jsx");

  assert.match(app, /mergeGuestCartItem/);
  assert.match(app, /displayedCartItems = cartItems/);
  assert.match(app, /displayedCartItemCount = cartItemCount/);
  assert.match(app, /setCartItems\(nextGuestCartItems\)/);
  assert.doesNotMatch(app, /로그인 후 장바구니를 이용해주세요/);
  assert.doesNotMatch(app, /guestCartItems/);
  assert.doesNotMatch(app, /saveGuestCartItems/);
  assert.doesNotMatch(app, /getStoredGuestCartItems/);
});

test("cart page renders the products added to the cart", () => {
  const app = read("../src/App.jsx");
  const cartPage = read("../src/components/CartPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(app, /cartItems/);
  assert.match(app, /setCartItems/);
  assert.match(app, /cartItems=\{displayedCartItems\}/);
  assert.match(cartPage, /cartItems/);
  assert.match(cartPage, /cart-item-list/);
  assert.match(cartPage, /cart-item-row/);
  assert.match(cartPage, /item\.quantity/);
  assert.match(styles, /\.cart-item-list/);
  assert.match(styles, /\.cart-item-row/);
});

test("cart page supports selecting items before buying", () => {
  const cartPage = read("../src/components/CartPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(cartPage, /useState/);
  assert.match(cartPage, /selectedCartItemIds/);
  assert.match(cartPage, /toggleCartItemSelection/);
  assert.match(cartPage, /toggleAllCartItems/);
  assert.match(cartPage, /selectedCartTotal/);
  assert.match(cartPage, /selectedCartItems\.length/);
  assert.match(cartPage, /선택 전체/);
  assert.match(cartPage, /선택 해제/);
  assert.match(cartPage, /선택상품 바로구매/);
  assert.match(cartPage, /쇼핑계속하기/);
  assert.match(cartPage, /disabled=\{selectedCartItems\.length === 0\}/);
  assert.match(styles, /\.cart-select-checkbox/);
  assert.match(styles, /\.cart-purchase-bar/);
  assert.match(styles, /\.cart-purchase-actions/);
});

test("cart page lets users change quantities and delete items", () => {
  const app = read("../src/App.jsx");
  const cartPage = read("../src/components/CartPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(app, /updateCartItemQuantity/);
  assert.match(app, /removeCartItem/);
  assert.match(app, /saveCartItems/);
  assert.match(app, /onQuantityChange=\{updateCartItemQuantity\}/);
  assert.match(app, /onRemoveItem=\{removeCartItem\}/);
  assert.match(cartPage, /onQuantityChange/);
  assert.match(cartPage, /onRemoveItem/);
  assert.match(cartPage, /cart-quantity-control/);
  assert.match(cartPage, /aria-label="수량 줄이기"/);
  assert.match(cartPage, /aria-label="수량 늘리기"/);
  assert.match(cartPage, /cart-remove-button/);
  assert.match(cartPage, /삭제/);
  assert.match(styles, /\.cart-quantity-control/);
  assert.match(styles, /\.cart-quantity-control[\s\S]*grid-template-columns: repeat\(3, 30px\)/);
  assert.match(styles, /\.cart-quantity-control button,[\s\S]*width: 30px/);
  assert.match(styles, /\.cart-quantity-control button,[\s\S]*min-height: 30px/);
  assert.match(styles, /\.cart-quantity-control button,[\s\S]*margin: 0/);
  assert.match(styles, /\.cart-quantity-control button,[\s\S]*padding: 0/);
  assert.match(styles, /\.cart-quantity-control span[\s\S]*width: 30px/);
  assert.match(styles, /\.cart-quantity-control span[\s\S]*min-height: 30px/);
  assert.match(styles, /\.cart-remove-button/);
});

test("home page keeps account actions only in the top navigation", () => {
  const home = read("../src/components/HomePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(home, /brand-user-greeting/);
  assert.doesNotMatch(home, /brand-landing-cta/);
  assert.match(styles, /\.brand-user-greeting/);
});

test("home page shows admin controls only for admin users", () => {
  const home = read("../src/components/HomePage.jsx");

  assert.match(home, /user\?\.user_type === "admin"/);
  assert.match(home, /관리자 페이지/);
});

test("home page shows role page controls for customers and sellers", () => {
  const home = read("../src/components/HomePage.jsx");

  assert.match(home, /user\?\.user_type === "customer"/);
  assert.match(home, /user\?\.user_type === "seller"/);
  assert.match(home, /마이페이지/);
  assert.match(home, /판매자페이지/);
});

test("home page shows a cart icon button with the cart item count", () => {
  const home = read("../src/components/HomePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(home, /onCartClick/);
  assert.match(home, /cartItemCount/);
  assert.match(home, /aria-label="장바구니"/);
  assert.match(home, /cart-nav-button/);
  assert.match(home, /cart-count-badge/);
  assert.match(styles, /\.cart-nav-button/);
  assert.match(styles, /\.cart-count-badge/);
});

test("cart navigation opens the cart page", () => {
  const cartPageUrl = new URL("../src/components/CartPage.jsx", import.meta.url);

  assert.equal(existsSync(cartPageUrl), true);

  const app = read("../src/App.jsx");
  const cartPage = read("../src/components/CartPage.jsx");

  assert.match(app, /CartPage/);
  assert.match(app, /page === "cart"/);
  assert.match(app, /onCartClick=\{\(\) => setPage\("cart"\)\}/);
  assert.match(cartPage, /장바구니/);
  assert.match(cartPage, /onBack/);
});

test("cart and product detail checkout actions open the order page", () => {
  const app = read("../src/App.jsx");
  const cartPage = read("../src/components/CartPage.jsx");
  const detail = read("../src/components/ProductDetailPage.jsx");

  assert.match(app, /OrderPage/);
  assert.match(app, /page === "order"/);
  assert.match(app, /checkoutItems/);
  assert.match(app, /openOrderPage/);
  assert.match(cartPage, /onCheckout/);
  assert.match(cartPage, /선택상품 바로구매/);
  assert.match(cartPage, /onClick=\{\(\) => onCheckout\?\.?\(selectedCartItems\)\}/);
  assert.match(detail, /onCheckout/);
  assert.match(detail, /결제하기/);
  assert.match(detail, /onClick=\{\(\) => onCheckout\?\.?\(product, quantity\)\}/);
});

test("guest users can check out without being redirected to login", () => {
  const app = read("../src/App.jsx");

  assert.match(app, /openOrderPage/);
  assert.match(app, /setCheckoutItems\(nextCheckoutItems\)/);
  assert.match(app, /setPage\("order"\)/);
  assert.doesNotMatch(app, /로그인 후 주문을 진행해주세요/);
  assert.doesNotMatch(app, /setPage\("login"\);\s*return;/);
});

test("order page follows the Zayunbon order form reference", () => {
  const orderPageUrl = new URL("../src/components/OrderPage.jsx", import.meta.url);

  assert.equal(existsSync(orderPageUrl), true);

  const orderPage = read("../src/components/OrderPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(orderPage, /BrandMotifs/);
  assert.match(orderPage, /주문서 작성/);
  assert.match(orderPage, /상품명/);
  assert.match(orderPage, /주문자/);
  assert.match(orderPage, /전화번호/);
  assert.match(orderPage, /이메일/);
  assert.match(orderPage, /주소찾기/);
  assert.match(orderPage, /입금자명/);
  assert.match(orderPage, /현금영수증/);
  assert.match(orderPage, /세금계산서/);
  assert.match(orderPage, /택배사/);
  assert.match(orderPage, /총 주문 금액/);
  assert.match(styles, /\.order-page-shell/);
  assert.match(styles, /\.order-form-panel/);
  assert.match(styles, /\.order-total-bar/);
});

test("order page lets users edit order quantities, remove items, and enter address after search", () => {
  const orderPage = read("../src/components/OrderPage.jsx");

  assert.match(orderPage, /editableOrderItems/);
  assert.match(orderPage, /increaseOrderItemQuantity/);
  assert.match(orderPage, /decreaseOrderItemQuantity/);
  assert.match(orderPage, /removeOrderItem/);
  assert.match(orderPage, /setIsAddressSearchOpen\(true\)/);
  assert.match(orderPage, /readOnly=\{!isAddressSearchOpen\}/);
  assert.match(orderPage, /id="order-address-line2"/);
  assert.match(orderPage, /placeholder="택배사를 입력해주세요"/);
  assert.doesNotMatch(orderPage, /defaultValue="로젠택배"/);
});

test("order page includes selectable payment information", () => {
  const orderPage = read("../src/components/OrderPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(orderPage, /결제 정보/);
  assert.match(orderPage, /name="paymentMethod"/);
  assert.match(orderPage, /value="card"/);
  assert.match(orderPage, /신용카드/);
  assert.match(orderPage, /value="bank_transfer"/);
  assert.match(orderPage, /계좌이체/);
  assert.match(orderPage, /value="kakao_pay"/);
  assert.match(orderPage, /카카오페이/);
  assert.match(orderPage, /value="naver_pay"/);
  assert.match(orderPage, /네이버페이/);
  assert.match(styles, /\.order-payment-options/);
});

test("order page has a final payment submit button", () => {
  const orderPage = read("../src/components/OrderPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(orderPage, /order-submit-area/);
  assert.match(orderPage, /order-submit-button/);
  assert.match(orderPage, /결제하기/);
  assert.match(orderPage, /disabled=\{orderItems\.length === 0\}/);
  assert.match(styles, /\.order-submit-area/);
  assert.match(styles, /\.order-submit-button/);
});

test("order page loads the PortOne V2 browser SDK with store and channel settings", () => {
  const orderPage = read("../src/components/OrderPage.jsx");
  const index = read("../index.html");
  const env = read("../.env");

  assert.match(env, /VITE_PORTONE_STORE_ID=store-596bc1b9-d3dd-45ff-bcf0-5bdd95f1755b/);
  assert.match(env, /VITE_PORTONE_CHANNEL_KEY=channel-key-f03b981a-8ca5-40b0-80d8-33f861163144/);
  assert.match(orderPage, /VITE_PORTONE_STORE_ID/);
  assert.match(orderPage, /VITE_PORTONE_CHANNEL_KEY/);
  assert.match(orderPage, /window\.PortOne/);
  assert.match(index, /cdn\.portone\.io\/v2\/browser-sdk\.js/);
  assert.doesNotMatch(orderPage, /window\.IMP/);
  assert.doesNotMatch(orderPage, /IMP\.init/);
  assert.doesNotMatch(index, /cdn\.iamport\.kr/);
});

test("order page starts a V2 payment with PortOne.requestPayment when payment button is clicked", () => {
  const orderPage = read("../src/components/OrderPage.jsx");
  const env = read("../.env");

  assert.match(orderPage, /paymentMethod/);
  assert.match(orderPage, /PAYMENT_METHOD_OPTIONS/);
  assert.match(env, /VITE_PORTONE_CHANNEL_KEY=channel-key-f03b981a-8ca5-40b0-80d8-33f861163144/);
  assert.match(orderPage, /PortOne\.requestPayment/);
  assert.match(orderPage, /storeId: PORTONE_STORE_ID/);
  assert.match(orderPage, /channelKey: PORTONE_CHANNEL_KEY/);
  assert.match(orderPage, /const paymentId = createPaymentId\(\)/);
  assert.match(orderPage, /paymentId,/);
  assert.match(orderPage, /payMethod: "CARD"/);
  assert.match(orderPage, /payMethod: "TRANSFER"/);
  assert.match(orderPage, /getSelectedPaymentOption/);
  assert.match(orderPage, /createPaymentId/);
  assert.match(orderPage, /handlePaymentSubmit/);
  assert.match(orderPage, /totalAmount/);
  assert.match(orderPage, /currency: "CURRENCY_KRW"/);
  assert.match(orderPage, /redirectUrl/);
  assert.match(orderPage, /customer: \{/);
  assert.match(orderPage, /buyerAddressLine1/);
  assert.match(orderPage, /buyerAddressLine2/);
  assert.match(orderPage, /addressLine1: buyerAddressLine1/);
  assert.match(orderPage, /addressLine2: buyerAddressLine2/);
  assert.match(orderPage, /zipcode: buyerPostcode/);
  assert.doesNotMatch(orderPage, /IMP\.request_pay/);
  assert.doesNotMatch(orderPage, /pg: PORTONE_KG_INICIS_PG/);
  assert.doesNotMatch(orderPage, /merchant_uid/);
  assert.match(orderPage, /onClick=\{handlePaymentSubmit\}/);
});

test("order page saves the order to the API after a successful payment", () => {
  const orderPage = read("../src/components/OrderPage.jsx");

  assert.match(orderPage, /API_BASE_URL/);
  assert.match(orderPage, /buildOrderPayload/);
  assert.match(orderPage, /const paymentId = createPaymentId\(\)/);
  assert.match(orderPage, /paymentId,/);
  assert.match(orderPage, /transaction_id: paymentId/);
  assert.match(orderPage, /customer_transaction_id: paymentId/);
  assert.match(orderPage, /provider_response: paymentResponse/);
  assert.match(orderPage, /fetch\(`\$\{API_BASE_URL\}\/orders`/);
  assert.match(orderPage, /method: "POST"/);
  assert.match(orderPage, /body: JSON\.stringify\(orderPayload\)/);
  assert.match(orderPage, /shipping_address/);
  assert.match(orderPage, /total_amount: totalAmount/);
  assert.match(orderPage, /payment: \{/);
  assert.match(orderPage, /status: "paid"/);
  assert.match(orderPage, /onOrderSuccess/);
  assert.match(orderPage, /onOrderSuccess\?\.?\(\{/);
});

test("successful orders open a branded order success page", () => {
  const successPageUrl = new URL("../src/components/OrderSuccessPage.jsx", import.meta.url);

  assert.equal(existsSync(successPageUrl), true);

  const app = read("../src/App.jsx");
  const orderPage = read("../src/components/OrderPage.jsx");
  const successPage = read("../src/components/OrderSuccessPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(app, /OrderSuccessPage/);
  assert.match(app, /orderSuccessInfo/);
  assert.match(app, /page === "order-success"/);
  assert.match(app, /onOrderSuccess/);
  assert.match(orderPage, /onOrderSuccess/);
  assert.match(orderPage, /onOrderSuccess\?\.?\(/);
  assert.match(successPage, /BrandMotifs/);
  assert.match(successPage, /결제가 성공적으로 완료되었습니다/);
  assert.match(successPage, /결제번호/);
  assert.match(successPage, /주문번호/);
  assert.match(successPage, /쇼핑 계속하기/);
  assert.match(styles, /\.order-success-shell/);
  assert.match(styles, /\.order-success-card/);
  assert.match(styles, /\.order-success-check/);
});

test("top greeting stacks the user name above the welcome text", () => {
  const home = read("../src/components/HomePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(home, /brand-user-name/);
  assert.match(home, /brand-user-welcome/);
  assert.match(styles, /\.brand-user-name/);
  assert.match(styles, /\.brand-user-welcome/);
});

test("signup member type options stay readable on the dark form", () => {
  const styles = read("../src/styles.css");

  assert.match(styles, /\.signup-scroll-content \.form-row select option/);
  assert.match(styles, /#fff7df/);
});

test("admin users can open the admin dashboard from the home page", () => {
  const app = read("../src/App.jsx");
  const home = read("../src/components/HomePage.jsx");

  assert.match(app, /AdminPage/);
  assert.match(app, /page === "admin"/);
  assert.match(home, /onAdminClick/);
  assert.match(home, /onClick=\{onAdminClick\}/);
});

test("admin page follows the premium operations dashboard structure", () => {
  const adminPageUrl = new URL("../src/components/AdminPage.jsx", import.meta.url);

  assert.equal(existsSync(adminPageUrl), true);

  const admin = read("../src/components/AdminPage.jsx");
  const styles = read("../src/styles.css");

  assert.match(admin, /자운본 관리자 센터/);
  assert.match(admin, /대시보드/);
  assert.match(admin, /상품관리/);
  assert.match(admin, /새 상품/);
  assert.match(admin, /주문관리/);
  assert.match(admin, /premiumAdminItems/);
  assert.match(admin, /admin-sidebar/);
  assert.match(admin, /admin-chart-card/);
  assert.doesNotMatch(admin, /"회원"/);
  assert.doesNotMatch(admin, /"통계"/);
  assert.doesNotMatch(admin, /"쿠폰"/);
  assert.doesNotMatch(admin, /"정산"/);
  assert.doesNotMatch(admin, /"고객지원"/);
  assert.match(styles, /\.admin-dashboard-shell/);
  assert.match(styles, /\.admin-sidebar/);
  assert.match(styles, /\.admin-chart-card/);
});

test("admin page uses the Zayunbon earth tone dashboard theme", () => {
  const styles = read("../src/styles.css");

  assert.match(styles, /\.admin-dashboard-shell[\s\S]*#b39155/);
  assert.match(styles, /\.admin-topbar[\s\S]*#321b10/);
  assert.match(styles, /\.admin-summary-grid[\s\S]*#e5d1a2/);
  assert.doesNotMatch(styles, /\.admin-summary-grid[\s\S]{0,180}#10a9ed/);
});

test("admin search button keeps readable contrast on hover", () => {
  const styles = read("../src/styles.css");

  assert.match(styles, /\.admin-filter-bar button:hover:not\(:disabled\)/);
  assert.match(styles, /\.admin-filter-bar button:hover:not\(:disabled\)[\s\S]*color: #fff0cf/);
  assert.match(styles, /\.admin-filter-bar button:hover:not\(:disabled\)[\s\S]*#321b10/);
  assert.match(styles, /\.admin-filter-bar button:hover:not\(:disabled\)[\s\S]*box-shadow/);
  assert.match(styles, /\.admin-filter-bar button:hover:not\(:disabled\)[\s\S]*transform: translateY\(-1px\)/);
});

test("admin dashboard links to the product creation page", () => {
  const app = read("../src/App.jsx");
  const admin = read("../src/components/AdminPage.jsx");

  assert.match(app, /ProductCreatePage/);
  assert.match(app, /page === "product-create"/);
  assert.match(admin, /onProductCreateClick/);
  assert.match(admin, /새 상품 등록하기/);
});

test("admin dashboard links to the order management page", () => {
  const orderManagePageUrl = new URL("../src/components/OrderManagePage.jsx", import.meta.url);

  assert.equal(existsSync(orderManagePageUrl), true);

  const app = read("../src/App.jsx");
  const admin = read("../src/components/AdminPage.jsx");
  const orderManage = read("../src/components/OrderManagePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(app, /OrderManagePage/);
  assert.match(app, /page === "order-manage"/);
  assert.match(admin, /onOrderManageClick/);
  assert.match(admin, /주문관리/);
  assert.match(orderManage, /주문관리/);
  assert.match(orderManage, /fetch\(`\$\{API_BASE_URL\}\/orders`\)/);
  assert.match(orderManage, /order-manage-table/);
  assert.match(orderManage, /payment\.status/);
  assert.match(orderManage, /order_status/);
  assert.match(styles, /\.order-manage-shell/);
  assert.match(styles, /\.order-manage-table/);
});

test("admin product menu opens the product management page", () => {
  const productManagePageUrl = new URL("../src/components/ProductManagePage.jsx", import.meta.url);

  assert.equal(existsSync(productManagePageUrl), true);

  const app = read("../src/App.jsx");
  const admin = read("../src/components/AdminPage.jsx");
  const productManage = read("../src/components/ProductManagePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(app, /ProductManagePage/);
  assert.match(app, /page === "product-manage"/);
  assert.match(admin, /onProductManageClick/);
  assert.match(admin, /상품관리/);
  assert.match(productManage, /상품관리/);
  assert.match(productManage, /전체목록/);
  assert.match(productManage, /등록된 상품/);
  assert.match(productManage, /상품코드/);
  assert.match(productManage, /판매가격/);
  assert.match(productManage, /products\?page=\$\{currentPage\}&limit=\$\{PRODUCTS_PER_PAGE\}/);
  assert.match(productManage, /const PRODUCTS_PER_PAGE = 2/);
  assert.match(productManage, /pagination/);
  assert.match(productManage, /totalPages/);
  assert.match(productManage, /이전/);
  assert.match(productManage, /다음/);
  assert.match(productManage, /onClick=\{onProductCreateClick\}/);
  assert.match(productManage, /상품등록/);
  assert.doesNotMatch(productManage, /상품일괄등록/);
  assert.match(styles, /\.product-manage-shell/);
  assert.match(styles, /\.product-manage-table/);
});

test("product management page supports bulk selection delete and locked row editing", () => {
  const productManage = read("../src/components/ProductManagePage.jsx");

  assert.match(productManage, /selectedProductIds/);
  assert.match(productManage, /toggleAllProducts/);
  assert.match(productManage, /toggleProductSelection/);
  assert.match(productManage, /handleDeleteSelected/);
  assert.match(productManage, /method: "DELETE"/);
  assert.match(productManage, /editingProductId/);
  assert.match(productManage, /startEditingProduct/);
  assert.match(productManage, /saveProduct/);
  assert.match(productManage, /method: "PATCH"/);
  assert.match(productManage, /readOnly=\{!isEditing\}/);
  assert.match(productManage, /disabled=\{!isEditing\}/);
  assert.match(productManage, /checked=\{areAllVisibleProductsSelected\}/);
  assert.match(productManage, /onChange=\{toggleAllProducts\}/);
  assert.match(productManage, /선택삭제/);
  assert.doesNotMatch(productManage, /선택수정/);
});

test("product creation page has the required admin form fields", () => {
  const productCreatePageUrl = new URL("../src/components/ProductCreatePage.jsx", import.meta.url);

  assert.equal(existsSync(productCreatePageUrl), true);

  const productCreate = read("../src/components/ProductCreatePage.jsx");
  const styles = read("../src/styles.css");

  assert.match(productCreate, /상품 등록/);
  assert.match(productCreate, /name="sku"/);
  assert.match(productCreate, /name="name"/);
  assert.match(productCreate, /name="price"/);
  assert.match(productCreate, /name="category"/);
  assert.match(productCreate, /name="imageUrl"/);
  assert.match(productCreate, /name="imagePublicId"/);
  assert.match(productCreate, /name="description"/);
  assert.match(productCreate, /본초관/);
  assert.match(productCreate, /이미지 미리보기/);
  assert.match(productCreate, /handleSubmit/);
  assert.match(productCreate, /event.preventDefault\(\)/);
  assert.match(productCreate, /onProductManageClick/);
  assert.match(productCreate, /상품관리/);
  assert.match(productCreate, /onClick=\{onProductManageClick\}/);
  assert.match(styles, /\.product-create-shell/);
  assert.match(styles, /\.product-form-row/);
  assert.match(styles, /\.product-image-grid/);
});

test("product creation page auto-generates category based sku values", () => {
  const productCreate = read("../src/components/ProductCreatePage.jsx");

  assert.match(productCreate, /categorySkuPrefixes/);
  assert.match(productCreate, /createSku/);
  assert.match(productCreate, /regenerateSku/);
  assert.match(productCreate, /readOnly/);
  assert.match(productCreate, /value=\{sku\}/);
  assert.match(productCreate, /onClick=\{regenerateSku\}/);
  assert.match(productCreate, /BON/);
  assert.match(productCreate, /HGS/);
});

test("product creation page removes detail editor and keeps wide fields inside the form", () => {
  const productCreate = read("../src/components/ProductCreatePage.jsx");
  const styles = read("../src/styles.css");

  assert.doesNotMatch(productCreate, /상품 상세설명/);
  assert.doesNotMatch(productCreate, /product-editor-box/);
  assert.doesNotMatch(styles, /\.product-editor-box/);
  assert.match(styles, /\.product-form-row > select,[\s\S]*\.product-form-row > textarea[\s\S]*width: calc\(100% - 48px\)/);
});

test("product creation form has a wider admin table", () => {
  const styles = read("../src/styles.css");

  assert.match(styles, /\.product-create-panel[\s\S]*width: min\(100% - 24px, 1280px\)/);
});

test("product creation page uploads images with the Cloudinary widget preview", () => {
  const productCreate = read("../src/components/ProductCreatePage.jsx");
  const envExample = read("../.env.example");

  assert.match(productCreate, /VITE_CLOUDINARY_CLOUD_NAME/);
  assert.match(productCreate, /VITE_CLOUDINARY_UPLOAD_PRESET/);
  assert.match(productCreate, /cloudName:.*\.trim\(\)/);
  assert.match(productCreate, /uploadPreset:.*\.trim\(\)/);
  assert.match(envExample, /VITE_CLOUDINARY_CLOUD_NAME=/);
  assert.match(envExample, /VITE_CLOUDINARY_UPLOAD_PRESET=/);
  assert.match(productCreate, /widget\.cloudinary\.com\/v2\.0\/global\/all\.js/);
  assert.match(productCreate, /createUploadWidget/);
  assert.match(productCreate, /result\.event === "success"/);
  assert.match(productCreate, /result\.info\.secure_url/);
  assert.match(productCreate, /result\.info\.public_id/);
  assert.match(productCreate, /value=\{imagePublicId\}/);
  assert.match(productCreate, /Cloudinary 업로드/);
});

test("product creation page submits products to the product API", () => {
  const productCreate = read("../src/components/ProductCreatePage.jsx");

  assert.match(productCreate, /const API_BASE_URL = import\.meta\.env\.VITE_API_BASE_URL \|\| "\/api"/);
  assert.match(productCreate, /buildProductPayload/);
  assert.match(productCreate, /image: \{/);
  assert.match(productCreate, /url: String\(formData\.get\("imageUrl"\)\)\.trim\(\)/);
  assert.match(productCreate, /public_id: String\(formData\.get\("imagePublicId"\)\)\.trim\(\)/);
  assert.match(productCreate, /price: Number\(formData\.get\("price"\)\)/);
  assert.match(productCreate, /fetch\(`\$\{API_BASE_URL\}\/products`/);
  assert.match(productCreate, /method: "POST"/);
  assert.match(productCreate, /JSON\.stringify\(payload\)/);
  assert.match(productCreate, /window\.alert\("상품등록 완료"\)/);
  assert.match(productCreate, /form\.reset\(\)/);
  assert.match(productCreate, /setCategory\(categories\[0\]\)/);
  assert.match(productCreate, /setImageUrl\(""\)/);
  assert.match(productCreate, /setImagePublicId\(""\)/);
  assert.match(productCreate, /setSku\(createSku\(categories\[0\]\)\)/);
  assert.doesNotMatch(productCreate, /상품 등록이 완료되었습니다/);
});
