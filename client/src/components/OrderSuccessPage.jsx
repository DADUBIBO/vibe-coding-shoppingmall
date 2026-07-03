import BrandMotifs from "./BrandMotifs.jsx";

const getOrderNumber = (order) =>
  order?.order_number || order?.orderNumber || order?._id || order?.id || "-";

const getPaymentNumber = (order) =>
  order?.payment?.transaction_id ||
  order?.payment?.customer_transaction_id ||
  order?.paymentId ||
  "-";

function OrderSuccessPage({ order, onBack }) {
  const paymentNumber = getPaymentNumber(order);
  const orderNumber = getOrderNumber(order);

  return (
    <main className="order-success-shell">
      <BrandMotifs />

      <header className="order-success-topbar">
        <div className="brand-lockup product-detail-lockup">
          <div className="brand-seal" aria-hidden="true">
            紫
          </div>
          <div>
            <strong>자운본</strong>
            <span>紫雲本</span>
          </div>
        </div>
      </header>

      <section className="order-success-card" aria-label="주문 성공">
        <div className="order-success-check" aria-hidden="true">
          <span />
        </div>
        <p className="order-success-kicker">ORDER COMPLETE</p>
        <h1>결제가 성공적으로 완료되었습니다</h1>
        <p className="order-success-copy">
          자운본이 주문 내용을 확인하고 정성껏 준비하겠습니다.
        </p>

        <dl className="order-success-details">
          <div>
            <dt>결제번호</dt>
            <dd>{paymentNumber}</dd>
          </div>
          <div>
            <dt>주문번호</dt>
            <dd>{orderNumber}</dd>
          </div>
        </dl>

        <button type="button" className="order-success-button" onClick={onBack}>
          쇼핑 계속하기
        </button>
      </section>
    </main>
  );
}

export default OrderSuccessPage;
