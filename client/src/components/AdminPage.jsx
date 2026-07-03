const premiumAdminItems = [
  { label: "대시보드", action: "dashboard" },
  { label: "상품관리", action: "products" },
  { label: "새 상품", action: "create" },
  { label: "주문관리", action: "orders" },
];

const summaryCards = [
  { label: "프리미엄 컬렉션", value: "4", note: "Signature · Recovery · Gift · Seasonal" },
  { label: "운영 상품", value: "관리중", note: "상품관리에서 가격과 분류를 조정하세요" },
  { label: "주문 흐름", value: "열림", note: "회원과 비회원 모두 주문 가능" },
  { label: "브랜드 톤", value: "Boutique", note: "과한 배너 없이 선별 노출" },
];

const operationNotes = [
  "상품은 많이 보여주기보다 컬렉션별 대표 제품 중심으로 운영합니다.",
  "주문관리는 결제 이후 주문 상태와 결제 상태를 확인하는 공간입니다.",
  "관리 메뉴는 실제 연결된 기능만 남겨 운영 중 혼선을 줄였습니다.",
];

function AdminHeader({ user, onBack, onLogout }) {
  return (
    <header className="admin-topbar">
      <strong>자운본 관리자 센터</strong>
      <div className="admin-top-actions">
        <span>{user?.name || "관리자"}님</span>
        <button type="button" onClick={onBack}>
          메인으로
        </button>
        <button type="button" onClick={onLogout}>
          로그아웃
        </button>
      </div>
    </header>
  );
}

function AdminSidebar({
  onOrderManageClick,
  onProductCreateClick,
  onProductManageClick,
}) {
  const handleAdminMenuClick = (action) => {
    if (action === "products") {
      onProductManageClick?.();
    }

    if (action === "create") {
      onProductCreateClick?.();
    }

    if (action === "orders") {
      onOrderManageClick?.();
    }
  };

  return (
    <aside className="admin-sidebar" aria-label="관리자 메뉴">
      {premiumAdminItems.map((item) => (
        <button
          type="button"
          key={item.label}
          onClick={() => handleAdminMenuClick(item.action)}
        >
          <span>{item.label}</span>
          <span aria-hidden="true">›</span>
        </button>
      ))}
    </aside>
  );
}

function AdminPage({
  user,
  onBack,
  onLogout,
  onOrderManageClick,
  onProductCreateClick,
  onProductManageClick,
}) {
  return (
    <main className="admin-dashboard-shell">
      <AdminHeader user={user} onBack={onBack} onLogout={onLogout} />
      <div className="admin-dashboard-layout">
        <AdminSidebar
          onOrderManageClick={onOrderManageClick}
          onProductCreateClick={onProductCreateClick}
          onProductManageClick={onProductManageClick}
        />

        <section className="admin-dashboard-content" aria-label="관리자 대시보드">
          <div className="admin-content-header">
            <div>
              <p className="admin-dashboard-kicker">Premium Boutique Operations</p>
              <h1>대시보드</h1>
            </div>
            <button type="button" onClick={onProductCreateClick}>
              새 상품 등록하기
            </button>
          </div>

          <div className="admin-summary-grid">
            {summaryCards.map((card) => (
              <article className="admin-summary-card" key={card.label}>
                <span>{card.label}</span>
                <strong>{card.value}</strong>
                <small>{card.note}</small>
              </article>
            ))}
          </div>

          <div className="admin-chart-grid">
            <article className="admin-chart-card admin-chart-card-wide">
              <h2>운영 바로가기</h2>
              <div className="admin-quick-actions">
                <button type="button" onClick={onProductManageClick}>
                  상품관리
                </button>
                <button type="button" onClick={onProductCreateClick}>
                  새 상품
                </button>
                <button type="button" onClick={onOrderManageClick}>
                  주문관리
                </button>
              </div>
            </article>

            <article className="admin-chart-card">
              <h2>브랜드 운영 메모</h2>
              <ul className="admin-operation-notes">
                {operationNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </article>
          </div>

          <section className="admin-lower-panel" aria-label="주문 및 상품 운영 현황">
            <div className="admin-bottom-stats">
              <article>
                <span>상품관리</span>
                <strong>연결됨</strong>
              </article>
              <article>
                <span>새 상품</span>
                <strong>연결됨</strong>
              </article>
              <article>
                <span>주문관리</span>
                <strong>연결됨</strong>
              </article>
              <article>
                <span>비회원 주문</span>
                <strong>허용</strong>
              </article>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

export default AdminPage;
