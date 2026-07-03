import { useState } from "react";

import BrandMotifs from "./BrandMotifs.jsx";

const formatPrice = (product) => {
  if (product?.price) {
    return product.price;
  }

  if (Number.isFinite(Number(product?.rawPrice))) {
    return `${Number(product.rawPrice).toLocaleString("ko-KR")}원`;
  }

  return "가격 문의";
};

const buildPremiumProductDescription = (productName, productCategory) =>
  `${productName}, 시간을 들여 고른 ${productCategory}입니다. 자운본의 시선으로 다시 한번 살핀 뒤, 깊은 향과 단정한 쓰임이 필요한 순간에 어울리도록 준비했습니다.`;

function ProductDetailPage({ onAddToCart, onBack, onCheckout, product }) {
  const [quantity, setQuantity] = useState(1);
  const productName = product?.name || "선택된 상품이 없습니다";
  const productPrice = formatPrice(product);
  const productCategory = product?.category || "자운본 셀렉션";
  const productDescription = buildPremiumProductDescription(productName, productCategory);
  const subtotal =
    Number.isFinite(Number(product?.rawPrice)) && product?.rawPrice !== null
      ? `${(Number(product.rawPrice) * quantity).toLocaleString("ko-KR")}원`
      : productPrice;

  return (
    <main className="product-detail-shell">
      <BrandMotifs />

      <header className="product-detail-topbar">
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
        <span className="detail-top-note">상품 상세</span>
      </header>

      {!product ? (
        <section className="product-detail-empty">
          <strong>상품을 다시 선택해주세요.</strong>
          <button type="button" onClick={onBack}>
            홈으로 이동
          </button>
        </section>
      ) : (
        <article className="product-detail-page" aria-label={`${productName} 상품 상세`}>
          <section className="detail-summary-grid">
            <div className="detail-image-panel">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={productName} />
              ) : (
                <div className="detail-image-placeholder" aria-hidden="true">
                  紫
                </div>
              )}
              <span>자운본 검수 상품</span>
            </div>

            <div className="detail-purchase-panel">
              <p className="detail-category">{productCategory}</p>
              <h1>{productName}</h1>
              <p className="detail-short-description">{productDescription}</p>

              <dl className="detail-info-list">
                <div>
                  <dt>판매가</dt>
                  <dd className="detail-price">{productPrice}</dd>
                </div>
                <div>
                  <dt>배송비</dt>
                  <dd>3,000원 · 70,000원 이상 무료배송</dd>
                </div>
                <div>
                  <dt>상품코드</dt>
                  <dd>{product.sku || product.id}</dd>
                </div>
              </dl>

              <div className="detail-quantity-row">
                <span>수량</span>
                <div className="detail-quantity-control">
                  <button
                    type="button"
                    aria-label="수량 줄이기"
                    onClick={() => setQuantity((value) => Math.max(value - 1, 1))}
                  >
                    -
                  </button>
                  <strong>{quantity}</strong>
                  <button
                    type="button"
                    aria-label="수량 늘리기"
                    onClick={() => setQuantity((value) => value + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="detail-total-row">
                <span>총 상품금액</span>
                <strong>{subtotal}</strong>
              </div>

              <div className="detail-action-row">
                <button type="button" onClick={() => onAddToCart?.(product, quantity)}>
                  장바구니
                </button>
                <button type="button" onClick={() => onCheckout?.(product, quantity)}>
                  결제하기
                </button>
              </div>
            </div>
          </section>

          <section className="detail-event-banner">
            <span>자운본 프리미엄 패키지</span>
            <strong>받는 순간까지 단정한 온도를 지킵니다</strong>
            <p>
              약재의 향이 흐트러지지 않도록 포장하고, 처음 여는 순간에도 쓰임을
              알 수 있도록 조용한 안내서를 함께 담습니다.
            </p>
          </section>

          <section className="detail-gift-section">
            <div>
              <span>Gift Ritual</span>
              <h2>차분한 격을 더한 선물의 형식</h2>
              <p>
                한지빛 결, 깊은 금색의 여백, 자운본의 보증 카드를 더해 말보다
                오래 남는 선물이 되도록 준비합니다. 귀한 마음이 과하지 않게,
                그러나 분명하게 전해지도록 마감합니다.
              </p>
            </div>
            <div className="detail-gift-box" aria-hidden="true">
              <span />
              <strong>紫雲本</strong>
            </div>
          </section>

          <section className="detail-story-section">
            <p className="detail-section-kicker">ADVANTAGE</p>
            <h2>좋은 약재는 오래 살핀 뒤에 남습니다</h2>
            <div className="detail-advantage-grid">
              <article>
                <strong>원료 선별</strong>
                <p>빛깔과 향, 손에 남는 감촉까지 확인해 자운본의 기준에 닿는 상품만 고릅니다.</p>
              </article>
              <article>
                <strong>결을 지키는 손질</strong>
                <p>원료가 가진 본래의 결을 해치지 않도록 손질과 포장을 차분히 나눠 진행합니다.</p>
              </article>
              <article>
                <strong>쓰임의 안내</strong>
                <p>보관과 활용 방법을 함께 담아 처음 고르는 분도 부담 없이 사용할 수 있게 돕습니다.</p>
              </article>
            </div>
          </section>

          <section className="detail-care-section">
            <h2>향과 품질을 오래 지키는 방법</h2>
            <div className="detail-care-grid">
              <article>
                <span>01</span>
                <strong>서늘하게 보관</strong>
                <p>직사광선을 피하고 밀봉해 두면 약재의 향과 색을 한결 오래 지킬 수 있습니다.</p>
              </article>
              <article>
                <span>02</span>
                <strong>필요한 만큼 사용</strong>
                <p>차와 탕, 요리에 맞춰 조금씩 덜어 쓰고 남은 분량은 다시 단정히 밀봉합니다.</p>
              </article>
              <article>
                <span>03</span>
                <strong>상태 확인</strong>
                <p>개봉 후에는 색과 향을 살피고, 오래 둘 때에는 냉장 보관으로 변화를 줄여주세요.</p>
              </article>
            </div>
          </section>

          <section className="detail-origin-section">
            <p className="detail-section-kicker">ORIGIN STORY</p>
            <h2>산지에서 포장까지, 조용히 이어지는 검수</h2>
            <div className="detail-origin-grid">
              {["산지 확인", "건조 관리", "선별 포장", "출고 검수"].map((label) => (
                <figure key={label}>
                  <div aria-hidden="true">
                    <span>紫</span>
                  </div>
                  <figcaption>{label}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        </article>
      )}
    </main>
  );
}

export default ProductDetailPage;
