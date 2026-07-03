import { useState } from "react";

import BrandMotifs from "./BrandMotifs.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const SHIPPING_FEE = 3000;
const PORTONE_STORE_ID =
  import.meta.env.VITE_PORTONE_STORE_ID || "store-596bc1b9-d3dd-45ff-bcf0-5bdd95f1755b";
const PORTONE_CHANNEL_KEY =
  import.meta.env.VITE_PORTONE_CHANNEL_KEY ||
  "channel-key-f03b981a-8ca5-40b0-80d8-33f861163144";
const PAYMENT_METHOD_OPTIONS = {
  bank_transfer: {
    payMethod: "TRANSFER",
  },
  card: {
    payMethod: "CARD",
  },
  kakao_pay: {
    payMethod: "CARD",
  },
  naver_pay: {
    payMethod: "CARD",
  },
};

const getItemPrice = (item) => {
  const price = Number(item?.price ?? item?.rawPrice);

  return Number.isFinite(price) ? price : 0;
};

const getItemQuantity = (item) => Math.max(Number(item?.quantity) || 1, 1);

const formatOrderPrice = (value) => `${Number(value).toLocaleString("ko-KR")}원`;

const createPaymentId = () => `payment-${Date.now()}`;

const createOrderNumber = () => {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");

  return `ORDER-${datePart}-${Date.now()}`;
};

const getInputValue = (id) => document.getElementById(id)?.value?.trim() || "";

const getSelectedPaymentMethod = () =>
  document.querySelector('input[name="paymentMethod"]:checked')?.value || "card";

const getSelectedPaymentOption = () => {
  const paymentMethod = getSelectedPaymentMethod();

  return PAYMENT_METHOD_OPTIONS[paymentMethod] || PAYMENT_METHOD_OPTIONS.card;
};

const getUserId = (user) => user?._id || user?.id || "";

const buildOrderPayload = ({
  buyerAddressLine1,
  buyerAddressLine2,
  buyerName,
  buyerPostcode,
  buyerTel,
  orderItems,
  paymentId,
  paymentMethod,
  paymentResponse,
  shippingFee,
  subtotal,
  totalAmount,
  user,
}) => {
  const userId = getUserId(user);
  const orderPayload = {
    order_number: createOrderNumber(),
    items: orderItems.map((item) => {
      const unitPrice = getItemPrice(item);
      const quantity = getItemQuantity(item);

      return {
        product: item.product || item.id,
        sku: item.sku || item.id || item.product || item.name,
        name: item.name,
        unit_price: unitPrice,
        quantity,
        line_total: unitPrice * quantity,
      };
    }),
    shipping_address: {
      recipient_name: buyerName,
      phone: buyerTel,
      postal_code: buyerPostcode,
      address_line1: buyerAddressLine1,
      address_line2: buyerAddressLine2,
    },
    payment: {
      method: paymentMethod,
      status: "paid",
      provider: "portone",
      transaction_id: paymentId,
      customer_transaction_id: paymentId,
      provider_response: paymentResponse,
    },
    subtotal,
    shipping_fee: shippingFee,
    discount_amount: 0,
    total_amount: totalAmount,
  };

  if (userId) {
    orderPayload.user = userId;
  }

  return orderPayload;
};

function OrderPage({ items = [], onBack, onOrderSuccess, user }) {
  const [editableOrderItems, setEditableOrderItems] = useState(items);
  const [isAddressSearchOpen, setIsAddressSearchOpen] = useState(false);
  const orderItems = editableOrderItems.length > 0 ? editableOrderItems : [];
  const subtotal = editableOrderItems.reduce(
    (total, item) => total + getItemPrice(item) * getItemQuantity(item),
    0,
  );
  const shippingFee = subtotal > 0 ? SHIPPING_FEE : 0;
  const totalAmount = subtotal + shippingFee;
  const [emailId = "", emailDomain = ""] = String(user?.email || "").split("@");

  const increaseOrderItemQuantity = (targetIndex) => {
    setEditableOrderItems((currentItems) =>
      currentItems.map((item, index) =>
        index === targetIndex
          ? { ...item, quantity: getItemQuantity(item) + 1 }
          : item,
      ),
    );
  };

  const decreaseOrderItemQuantity = (targetIndex) => {
    setEditableOrderItems((currentItems) =>
      currentItems.map((item, index) =>
        index === targetIndex
          ? { ...item, quantity: Math.max(getItemQuantity(item) - 1, 1) }
          : item,
      ),
    );
  };

  const removeOrderItem = (targetIndex) => {
    setEditableOrderItems((currentItems) =>
      currentItems.filter((_, index) => index !== targetIndex),
    );
  };

  const handlePaymentSubmit = async () => {
    const PortOne = window.PortOne;

    if (!PortOne) {
      window.alert("결제 모듈을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    if (orderItems.length === 0) {
      window.alert("주문할 상품을 선택해주세요.");
      return;
    }

    const paymentOption = getSelectedPaymentOption();
    const paymentMethod = getSelectedPaymentMethod();
    const paymentId = createPaymentId();
    const emailLocalPart = getInputValue("order-email-id");
    const emailDomainPart = getInputValue("order-email-domain");
    const buyerName = getInputValue("order-name") || user?.name || "";
    const buyerPostcode = getInputValue("order-postal-code");
    const buyerAddressLine1 = getInputValue("order-address-line1");
    const buyerAddressLine2 = getInputValue("order-address-line2");
    const buyerEmail =
      emailLocalPart && emailDomainPart
        ? `${emailLocalPart}@${emailDomainPart}`
        : user?.email || "";
    const buyerTel = [
      getInputValue("order-phone-prefix"),
      getInputValue("order-phone-middle"),
      getInputValue("order-phone-last"),
    ]
      .filter(Boolean)
      .join("-");
    const orderName =
      orderItems.length === 1
        ? orderItems[0].name
        : `${orderItems[0].name} 외 ${orderItems.length - 1}건`;
    const customerAddress =
      buyerAddressLine1 && buyerAddressLine2
        ? {
            addressLine1: buyerAddressLine1,
            addressLine2: buyerAddressLine2,
            zipcode: buyerPostcode,
          }
        : undefined;

    try {
      const response = await PortOne.requestPayment({
        ...paymentOption,
        storeId: PORTONE_STORE_ID,
        channelKey: PORTONE_CHANNEL_KEY,
        paymentId,
        orderName,
        totalAmount,
        currency: "CURRENCY_KRW",
        redirectUrl: `${window.location.origin}/payments/complete/mobile`,
        customer: {
          fullName: buyerName,
          email: buyerEmail,
          phoneNumber: buyerTel,
          address: customerAddress,
        },
      });

      if (response?.code) {
        window.alert(`결제에 실패했습니다. ${response.message || ""}`);
        return;
      }

      const paymentResponse = response || { paymentId };
      const orderPayload = buildOrderPayload({
        buyerAddressLine1,
        buyerAddressLine2,
        buyerName,
        buyerPostcode,
        buyerTel,
        orderItems,
        paymentId,
        paymentMethod,
        paymentResponse,
        shippingFee,
        subtotal,
        totalAmount,
        user,
      });
      const orderSaveResponse = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });
      const savedOrder = await orderSaveResponse.json().catch(() => ({}));

      if (!orderSaveResponse.ok) {
        window.alert(
          `결제는 완료되었지만 주문 저장에 실패했습니다. ${savedOrder.message || ""}`,
        );
        return;
      }

      onOrderSuccess?.({
        ...savedOrder,
        paymentId,
      });
    } catch (error) {
      window.alert(`결제 요청 중 오류가 발생했습니다. ${error?.message || ""}`);
    }
  };

  return (
    <main className="order-page-shell">
      <BrandMotifs />

      <header className="product-detail-topbar order-page-topbar">
        <button type="button" className="detail-back-button" onClick={onBack}>
          돌아가기
        </button>
        <div className="brand-lockup product-detail-lockup">
          <div className="brand-seal" aria-hidden="true">
            紫
          </div>
          <div>
            <strong>자운본</strong>
            <span>紫雲本</span>
          </div>
        </div>
        <span className="detail-top-note">주문서 작성</span>
      </header>

      <section className="order-form-panel" aria-label="주문서 작성">
        <div className="order-form-heading">
          <p>ORDER SHEET</p>
          <h1>주문서 작성</h1>
          <span>선택하신 약재를 확인하고 배송 정보를 입력해주세요.</span>
        </div>

        <div className="order-form-grid">
          <div className="order-form-row order-product-row">
            <label htmlFor="order-product-select">상품명</label>
            <div className="order-product-field">
              <select id="order-product-select" defaultValue={orderItems[0]?.name || ""}>
                {orderItems.length > 0 ? (
                  orderItems.map((item, index) => (
                    <option key={`${item.id || item.product || item.name}-${index}`}>
                      {item.name}
                    </option>
                  ))
                ) : (
                  <option>선택된 상품이 없습니다</option>
                )}
              </select>
            </div>
          </div>

          <div className="order-item-list">
            {orderItems.map((item, index) => {
              const price = getItemPrice(item);
              const quantity = getItemQuantity(item);

              return (
                <article
                  className="order-item-row"
                  key={`${item.id || item.product || item.name}-${index}`}
                >
                  <strong>{item.name}</strong>
                  <div className="order-quantity-control" aria-label={`${item.name} 수량`}>
                    <button
                      type="button"
                      aria-label="수량 줄이기"
                      onClick={() => decreaseOrderItemQuantity(index)}
                    >
                      -
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      aria-label="수량 늘리기"
                      onClick={() => increaseOrderItemQuantity(index)}
                    >
                      +
                    </button>
                  </div>
                  <em>{formatOrderPrice(price * quantity)}</em>
                  <button
                    type="button"
                    className="order-delete-button"
                    onClick={() => removeOrderItem(index)}
                  >
                    삭제
                  </button>
                </article>
              );
            })}
          </div>

          <div className="order-form-row">
            <label htmlFor="order-name">주문자</label>
            <input id="order-name" type="text" defaultValue={user?.name || ""} />
          </div>

          <div className="order-form-row order-phone-row">
            <label htmlFor="order-phone-prefix">전화번호</label>
            <div className="order-inline-fields">
              <select id="order-phone-prefix" defaultValue="010">
                <option>010</option>
                <option>011</option>
                <option>016</option>
                <option>017</option>
              </select>
              <span>-</span>
              <input
                id="order-phone-middle"
                type="text"
                aria-label="전화번호 가운데 자리"
              />
              <span>-</span>
              <input
                id="order-phone-last"
                type="text"
                aria-label="전화번호 마지막 자리"
              />
            </div>
          </div>

          <div className="order-form-row order-email-row">
            <label htmlFor="order-email-id">이메일</label>
            <div className="order-inline-fields">
              <input id="order-email-id" type="text" defaultValue={emailId} />
              <span>@</span>
              <input
                id="order-email-domain"
                type="text"
                aria-label="이메일 도메인"
                defaultValue={emailDomain}
              />
              <select defaultValue="">
                <option value="">선택</option>
                <option value="naver.com">naver.com</option>
                <option value="gmail.com">gmail.com</option>
                <option value="daum.net">daum.net</option>
              </select>
            </div>
          </div>

          <div className="order-form-row order-address-row">
            <label htmlFor="order-postal-code">주소</label>
            <div className="order-address-fields">
              <div>
                <input
                  id="order-postal-code"
                  type="text"
                  placeholder="우편번호"
                  readOnly={!isAddressSearchOpen}
                />
                <button type="button" onClick={() => setIsAddressSearchOpen(true)}>
                  주소찾기
                </button>
              </div>
              <input
                id="order-address-line1"
                type="text"
                aria-label="기본 주소"
                defaultValue={user?.address || ""}
                placeholder={
                  isAddressSearchOpen ? "주소를 입력해주세요" : "주소찾기를 눌러주세요"
                }
                readOnly={!isAddressSearchOpen}
              />
              <input
                id="order-address-line2"
                type="text"
                aria-label="상세 주소"
                placeholder="상세주소를 입력해주세요"
                readOnly={!isAddressSearchOpen}
              />
            </div>
          </div>

          <div className="order-form-row">
            <label htmlFor="order-depositor">입금자명</label>
            <input id="order-depositor" type="text" defaultValue={user?.name || ""} />
          </div>

          <div className="order-form-row">
            <span className="order-row-label">증빙자료</span>
            <div className="order-radio-group">
              <label>
                <input type="radio" name="receiptType" defaultChecked />
                현금영수증
              </label>
              <label>
                <input type="radio" name="receiptType" />
                세금계산서
              </label>
            </div>
          </div>

          <div className="order-form-row">
            <label htmlFor="order-delivery">택배사</label>
            <input
              id="order-delivery"
              type="text"
              placeholder="택배사를 입력해주세요"
            />
          </div>

          <div className="order-form-row">
            <label htmlFor="order-agency">대리점명</label>
            <input id="order-agency" type="text" />
          </div>

          <div className="order-form-row order-payment-row">
            <span className="order-row-label">결제 정보</span>
            <div className="order-payment-options">
              <label>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  defaultChecked
                />
                신용카드
              </label>
              <label>
                <input type="radio" name="paymentMethod" value="bank_transfer" />
                계좌이체
              </label>
              <label>
                <input type="radio" name="paymentMethod" value="kakao_pay" />
                카카오페이
              </label>
              <label>
                <input type="radio" name="paymentMethod" value="naver_pay" />
                네이버페이
              </label>
            </div>
          </div>
        </div>

        <div className="order-total-bar">
          <div>
            <span>상품금액</span>
            <strong>{formatOrderPrice(subtotal)}</strong>
            <span>+ 배송비</span>
            <strong>{formatOrderPrice(shippingFee)}</strong>
          </div>
          <div>
            <span>총 주문 금액</span>
            <strong>{formatOrderPrice(totalAmount)}</strong>
          </div>
        </div>

        <div className="order-submit-area">
          <button
            type="button"
            className="order-submit-button"
            disabled={orderItems.length === 0}
            onClick={handlePaymentSubmit}
          >
            결제하기
          </button>
        </div>
      </section>
    </main>
  );
}

export default OrderPage;
