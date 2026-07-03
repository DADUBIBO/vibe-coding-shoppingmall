import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const formatOrderAmount = (amount) =>
  Number.isFinite(Number(amount))
    ? `${Number(amount).toLocaleString("ko-KR")}원`
    : "-";

const formatOrderDate = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("ko-KR");
};

const getRecipientName = (order) =>
  order.shipping_address?.recipient_name || order.customer_name || "비회원 주문";

function OrderManagePage({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("주문 목록을 불러오는 중입니다.");

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/orders`);
        const data = await response.json().catch(() => []);

        if (!response.ok) {
          throw new Error(data.message || "주문 목록을 불러오지 못했습니다.");
        }

        if (isMounted) {
          setOrders(Array.isArray(data) ? data : []);
          setMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setOrders([]);
          setMessage(error.message);
        }
      }
    };

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="admin-dashboard-shell order-manage-shell">
      <header className="admin-topbar">
        <strong>자운본 주문관리</strong>
        <div className="admin-top-actions">
          <button type="button" onClick={onBack}>
            관리자 센터
          </button>
        </div>
      </header>

      <section className="order-manage-panel" aria-label="주문관리">
        <div className="admin-content-header">
          <div>
            <p className="admin-dashboard-kicker">Orders</p>
            <h1>주문관리</h1>
          </div>
          <span className="order-manage-count">
            {orders.length.toLocaleString("ko-KR")}건
          </span>
        </div>

        <div className="order-manage-table-wrap">
          <table className="order-manage-table">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>수령인</th>
                <th>결제</th>
                <th>주문상태</th>
                <th>금액</th>
                <th>주문일</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const payment = order.payment || {};

                return (
                  <tr key={order._id || order.order_number}>
                    <td>{order.order_number || "-"}</td>
                    <td>{getRecipientName(order)}</td>
                    <td>{payment.status || "-"}</td>
                    <td>{order.order_status || "-"}</td>
                    <td>{formatOrderAmount(order.total_amount)}</td>
                    <td>{formatOrderDate(order.createdAt)}</td>
                  </tr>
                );
              })}
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="order-manage-empty">
                    {message || "조회된 주문이 없습니다."}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default OrderManagePage;
