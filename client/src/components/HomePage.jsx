import { useEffect, useMemo, useState } from "react";
import BrandMotifs from "./BrandMotifs.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const fallbackHomeProducts = [
  {
    id: "fallback-antler",
    name: "녹용",
    price: null,
    image: { url: "" },
    description: "깊은 회복감과 품격 있는 선물감을 함께 담은 대표 약재",
  },
  {
    id: "fallback-red-ginseng",
    name: "홍삼",
    price: null,
    image: { url: "" },
    description: "매일의 균형을 위한 프리미엄 한방 루틴",
  },
  {
    id: "fallback-angelica",
    name: "당귀",
    price: null,
    image: { url: "" },
    description: "부드러운 순환감을 위한 자운본 셀렉션",
  },
  {
    id: "fallback-herbal-tea",
    name: "한방차",
    price: null,
    image: { url: "" },
    description: "계절의 리듬에 맞춘 차분한 웰니스 티",
  },
];

const boutiqueCollections = [
  {
    label: "Signature Collection",
    title: "자운본을 대표하는 깊은 원료",
    description: "녹용, 홍삼, 침향처럼 브랜드의 기준이 되는 고급 약재를 선별합니다.",
  },
  {
    label: "Recovery Edit",
    title: "몸의 리듬을 다시 세우는 회복의 선택",
    description: "피로, 기력, 균형을 생각하는 분들을 위한 조용한 추천입니다.",
  },
  {
    label: "Gift Edit",
    title: "마음을 담아 건네는 프리미엄 선물",
    description: "부모님, 은사, 소중한 사람에게 어울리는 정갈한 구성을 제안합니다.",
  },
  {
    label: "Seasonal Ritual",
    title: "계절에 맞춰 고르는 한방 루틴",
    description: "날씨와 컨디션에 따라 달라지는 몸의 감각을 섬세하게 돌봅니다.",
  },
];

const buildBoutiqueProductSummary = (product) => {
  const name = product.name || "자운본 셀렉션";
  const category = product.category || "프리미엄 약재";

  return `${name}, 시간을 들여 고른 ${category}입니다. 깊은 향과 단정한 쓰임을 기준으로 자운본의 시선에 맞춰 소개합니다.`;
};

const normalizeHomeProduct = (product) => ({
  category: product.category || "자운본 셀렉션",
  description: buildBoutiqueProductSummary(product),
  id: product._id || product.sku || product.id || product.name,
  imageUrl: product.image?.url || "",
  name: product.name,
  price:
    Number.isFinite(Number(product.price)) && product.price !== null
      ? `${Number(product.price).toLocaleString("ko-KR")}원`
      : "가격 문의",
  rawPrice:
    Number.isFinite(Number(product.price)) && product.price !== null
      ? Number(product.price)
      : null,
  sku: product.sku || product._id || product.id || "",
});

function HomePage({
  cartItemCount = 0,
  onAdminClick,
  onCartClick,
  onLoginClick,
  onLogoutClick,
  onProductClick,
  onSignupClick,
  user,
}) {
  const [homeProducts, setHomeProducts] = useState([]);
  const isCustomer = user?.user_type === "customer";
  const isSeller = user?.user_type === "seller";
  const isAdmin = user?.user_type === "admin";
  const sourceProducts = homeProducts.length > 0 ? homeProducts : fallbackHomeProducts;
  const featuredProducts = useMemo(
    () => sourceProducts.slice(0, 4).map(normalizeHomeProduct),
    [sourceProducts],
  );
  const displayProducts = featuredProducts;

  useEffect(() => {
    let isMounted = true;

    const fetchHomeProducts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/products`);

        if (!response.ok) {
          throw new Error("Failed to fetch home products");
        }

        const data = await response.json();
        const products = Array.isArray(data.items) ? data.items : data;

        if (isMounted && Array.isArray(products)) {
          setHomeProducts(products);
        }
      } catch {
        if (isMounted) {
          setHomeProducts([]);
        }
      }
    };

    fetchHomeProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="wind-login-shell">
      <section className="wind-login-stage wind-home-stage" aria-label="홈">
        <BrandMotifs />

        <header className="brand-landing-nav">
          <div className="brand-lockup brand-landing-lockup">
            <div className="brand-seal" aria-hidden="true">
              紫
            </div>
            <div>
              <strong>자운본</strong>
              <span>紫雲本</span>
            </div>
          </div>

          <div className="brand-landing-actions">
            {user ? (
              <>
                <span className="brand-user-greeting">
                  <strong className="brand-user-name">{user.name}님</strong>
                  <span className="brand-user-welcome">
                    자운본에 오신 것을 환영합니다.
                  </span>
                </span>
                {isCustomer && (
                  <button type="button" className="role-page-button">
                    마이페이지
                  </button>
                )}
                {isSeller && (
                  <button type="button" className="role-page-button">
                    판매자페이지
                  </button>
                )}
                {isAdmin && (
                  <button type="button" className="admin-page-button" onClick={onAdminClick}>
                    관리자 페이지
                  </button>
                )}
                <button type="button" onClick={onLogoutClick}>
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={onLoginClick}>
                  로그인
                </button>
                <button type="button" onClick={onSignupClick}>
                  회원가입
                </button>
              </>
            )}
            <button
              type="button"
              className="cart-nav-button"
              aria-label="장바구니"
              onClick={onCartClick}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.5 6.5h14l-1.7 7.2H8.1L6.5 6.5Z" />
                <path d="M3.5 4.5h2.1l2.5 11.2h10.3" />
                <circle cx="9.5" cy="19" r="1.4" />
                <circle cx="17" cy="19" r="1.4" />
              </svg>
              <span className="cart-count-badge">{cartItemCount}</span>
            </button>
          </div>
        </header>

        <section className="brand-landing-hero brand-boutique-hero">
          <div className="brand-landing-copy">
            <p className="brand-eyebrow">Premium Herbal Boutique</p>
            <h1>
              자운본
              <span>고요하게 고르는 귀한 약재</span>
            </h1>
            <p>
              자운본은 많은 상품을 늘어놓기보다, 회복과 선물의 순간에 어울리는
              약재를 한 점씩 고르는 프리미엄 한방 부티크입니다.
            </p>
          </div>

          <aside className="brand-boutique-note" aria-label="자운본 쇼핑 철학">
            <span>01</span>
            <strong>많이 보이기보다 깊이 남기는 선택</strong>
            <p>
              좋은 것은 서두르지 않고, 필요한 순간에 조용히 닿습니다.
              자운본은 계절과 마음에 맞는 제품만 정갈하게 권합니다.
            </p>
          </aside>
        </section>

        <section className="brand-boutique-collections" aria-label="자운본 컬렉션">
          {boutiqueCollections.map((collection) => (
            <article className="brand-boutique-collection" key={collection.label}>
              <span>{collection.label}</span>
              <strong>{collection.title}</strong>
              <p>{collection.description}</p>
            </article>
          ))}
        </section>

        <section className="brand-boutique-products" aria-label="자운본 추천 상품">
          <div className="brand-boutique-section-heading">
            <p>Selected Pieces</p>
            <h2>오늘의 자운본 셀렉션</h2>
          </div>
          <div className="brand-boutique-product-grid">
            {displayProducts.map((product) => (
              <button
                type="button"
                className="brand-boutique-product brand-herb-card-button"
                key={product.id}
                onClick={() => onProductClick?.(product)}
              >
                {product.imageUrl ? (
                  <img
                    className="brand-boutique-product-image"
                    src={product.imageUrl}
                    alt={product.name}
                  />
                ) : (
                  <div
                    className="brand-boutique-product-image brand-boutique-product-placeholder"
                    aria-hidden="true"
                  >
                    紫
                  </div>
                )}
                <span>{product.category}</span>
                <strong>{product.name}</strong>
                <p>{product.description}</p>
                <em className="brand-boutique-product-price">{product.price}</em>
              </button>
            ))}
          </div>
        </section>

        <section className="brand-info-strip">
          <div>
            <strong>한 점의 기준</strong>
            <span>빛깔과 향, 쓰임을 살펴 오래 곁에 둘 만한 약재만 남깁니다.</span>
          </div>
          <div>
            <strong>선물의 온도</strong>
            <span>받는 분의 하루까지 생각해 포장과 안내를 단정하게 갖춥니다.</span>
          </div>
          <div>
            <strong>고요한 구매</strong>
            <span>회원가입 없이도 필요한 순간에 차분히 주문할 수 있습니다.</span>
          </div>
        </section>
      </section>
    </main>
  );
}

export default HomePage;
