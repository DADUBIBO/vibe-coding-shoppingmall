import { useState } from "react";

import BrandMotifs from "./BrandMotifs.jsx";

const formatCartPrice = (item) => {
  if (!Number.isFinite(Number(item.price))) {
    return "가격 문의";
  }

  return `${Number(item.price).toLocaleString("ko-KR")}원`;
};

const getCartItemSelectionId = (item, index) =>
  item.id || item.product || `${item.name || "cart-item"}-${index}`;

const getCartItemTotal = (item) => {
  const price = Number(item.price);

  if (!Number.isFinite(price)) {
    return 0;
  }

  return price * Math.max(Number(item.quantity) || 1, 1);
};

const getCartItemQuantity = (item) => Math.max(Number(item.quantity) || 1, 1);

function CartPage({
  cartItemCount = 0,
  cartItems = [],
  onBack,
  onCheckout,
  onQuantityChange,
  onRemoveItem,
}) {
  const [deselectedCartItemIds, setDeselectedCartItemIds] = useState([]);
  const selectableCartItemIds = cartItems.map(getCartItemSelectionId);
  const selectedCartItemIds = selectableCartItemIds.filter(
    (itemId) => !deselectedCartItemIds.includes(itemId),
  );
  const areAllCartItemsSelected =
    selectableCartItemIds.length > 0 &&
    selectableCartItemIds.every((itemId) => selectedCartItemIds.includes(itemId));
  const selectedCartItems = cartItems.filter((item, index) =>
    selectedCartItemIds.includes(getCartItemSelectionId(item, index)),
  );
  const selectedCartTotal = selectedCartItems.reduce(
    (total, item) => total + getCartItemTotal(item),
    0,
  );

  const toggleCartItemSelection = (itemId) => {
    setDeselectedCartItemIds((currentIds) =>
      currentIds.includes(itemId)
        ? currentIds.filter((selectedId) => selectedId !== itemId)
        : [...currentIds, itemId],
    );
  };

  const toggleAllCartItems = () => {
    setDeselectedCartItemIds(areAllCartItemsSelected ? selectableCartItemIds : []);
  };

  return (
    <main className="cart-page-shell">
      <BrandMotifs />

      <header className="cart-page-topbar">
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
        <span className="detail-top-note">장바구니</span>
      </header>

      <section className="cart-page-panel" aria-label="장바구니">
        <div className="cart-page-summary">
          <div>
            <span>장바구니</span>
            <small>선택 {selectedCartItems.length.toLocaleString("ko-KR")}개</small>
          </div>
          <strong>{cartItemCount.toLocaleString("ko-KR")}개</strong>
        </div>
        {cartItems.length > 0 ? (
          <>
            <div className="cart-item-list">
              {cartItems.map((item, index) => {
                const itemSelectionId = getCartItemSelectionId(item, index);
                const itemQuantity = getCartItemQuantity(item);

                return (
                  <article className="cart-item-row" key={itemSelectionId}>
                    <label className="cart-select-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedCartItemIds.includes(itemSelectionId)}
                        onChange={() => toggleCartItemSelection(itemSelectionId)}
                        aria-label={`${item.name} 선택`}
                      />
                    </label>
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} />
                    ) : (
                      <div className="cart-item-placeholder" aria-hidden="true">
                        紫
                      </div>
                    )}
                    <div>
                      <strong>{item.name}</strong>
                      <span>{formatCartPrice(item)}</span>
                    </div>
                    <div className="cart-quantity-control">
                      <button
                        type="button"
                        aria-label="수량 줄이기"
                        disabled={itemQuantity <= 1}
                        onClick={() => onQuantityChange?.(item, itemQuantity - 1)}
                      >
                        -
                      </button>
                      <span>{itemQuantity}</span>
                      <button
                        type="button"
                        aria-label="수량 늘리기"
                        onClick={() => onQuantityChange?.(item, itemQuantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-remove-button"
                      onClick={() => onRemoveItem?.(item)}
                    >
                      삭제
                    </button>
                  </article>
                );
              })}
            </div>

            <div className="cart-purchase-bar">
              <label className="cart-bulk-check">
                <input
                  type="checkbox"
                  checked={areAllCartItemsSelected}
                  onChange={toggleAllCartItems}
                />
                <span>{areAllCartItemsSelected ? "선택 해제" : "선택 전체"}</span>
              </label>
              <div className="cart-selected-total">
                <span>선택 합계</span>
                <strong>{selectedCartTotal.toLocaleString("ko-KR")}원</strong>
              </div>
              <div className="cart-purchase-actions">
                <button
                  type="button"
                  disabled={selectedCartItems.length === 0}
                  onClick={() => onCheckout?.(selectedCartItems)}
                >
                  선택상품 바로구매
                </button>
                <button type="button" className="cart-continue-button">
                  쇼핑계속하기
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="cart-empty-state">
            <strong>담긴 상품을 확인하는 공간입니다.</strong>
            <p>상품 상세에서 장바구니에 담은 약재가 이곳에 표시됩니다.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default CartPage;
