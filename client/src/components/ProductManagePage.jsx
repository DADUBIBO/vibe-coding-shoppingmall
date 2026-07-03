import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
const PRODUCTS_PER_PAGE = 2;

const categories = ["전체분류", "본초관", "명품관", "인삼관", "홍삼관", "한방차", "웰빙관", "식품관"];

const formatPrice = (price) => Number(price || 0).toLocaleString("ko-KR");
const parsePrice = (price) => Number(String(price).replaceAll(",", ""));
const getProductId = (product) => product._id || product.id || product.sku;

const createProductDraft = (product) => ({
  name: product.name || "",
  price: String(product.price ?? 0),
  category: product.category || categories[1],
});

function ProductManagePage({ onBack, onProductCreateClick }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("전체분류");
  const [keyword, setKeyword] = useState("");
  const [message, setMessage] = useState("상품 목록을 불러오는 중입니다.");
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [editingProductId, setEditingProductId] = useState("");
  const [productDrafts, setProductDrafts] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PRODUCTS_PER_PAGE,
    totalItems: 0,
    totalPages: 1,
  });

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/products?page=${currentPage}&limit=${PRODUCTS_PER_PAGE}`);
        const data = await response.json().catch(() => ({ items: [], pagination: {} }));

        if (!response.ok) {
          throw new Error(data.message || "상품 목록을 불러오지 못했습니다.");
        }

        if (isMounted) {
          const nextProducts = Array.isArray(data.items) ? data.items : [];
          const nextPagination = data.pagination || {};

          setProducts(nextProducts);
          setPagination({
            page: nextPagination.page || currentPage,
            limit: nextPagination.limit || PRODUCTS_PER_PAGE,
            totalItems: nextPagination.totalItems || nextProducts.length,
            totalPages: Math.max(nextPagination.totalPages || 1, 1),
          });
          setSelectedProductIds([]);
          setEditingProductId("");
          setMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setProducts([]);
          setMessage(error.message);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [currentPage]);

  const filteredProducts = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory = category === "전체분류" || product.category === category;
      const matchesKeyword =
        !normalizedKeyword ||
        product.name?.toLowerCase().includes(normalizedKeyword) ||
        product.sku?.toLowerCase().includes(normalizedKeyword);

      return matchesCategory && matchesKeyword;
    });
  }, [category, keyword, products]);

  const visibleProductIds = useMemo(() => filteredProducts.map(getProductId), [filteredProducts]);
  const areAllVisibleProductsSelected =
    visibleProductIds.length > 0 && visibleProductIds.every((productId) => selectedProductIds.includes(productId));

  const toggleAllProducts = (event) => {
    if (event.target.checked) {
      setSelectedProductIds((currentIds) => Array.from(new Set([...currentIds, ...visibleProductIds])));
      return;
    }

    setSelectedProductIds((currentIds) => currentIds.filter((productId) => !visibleProductIds.includes(productId)));
  };

  const toggleProductSelection = (productId) => {
    setSelectedProductIds((currentIds) =>
      currentIds.includes(productId)
        ? currentIds.filter((currentId) => currentId !== productId)
        : [...currentIds, productId],
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedProductIds.length === 0) {
      setMessage("삭제할 상품을 선택해주세요.");
      return;
    }

    try {
      await Promise.all(
        selectedProductIds.map(async (productId) => {
          const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
            method: "DELETE",
          });
          const data = await response.json().catch(() => ({}));

          if (!response.ok) {
            throw new Error(data.message || "선택한 상품 삭제에 실패했습니다.");
          }
        }),
      );

      setProducts((currentProducts) => currentProducts.filter((product) => !selectedProductIds.includes(getProductId(product))));
      setSelectedProductIds([]);
      setEditingProductId("");
      setMessage("선택한 상품이 삭제되었습니다.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const startEditingProduct = (product) => {
    const productId = getProductId(product);

    setEditingProductId(productId);
    setProductDrafts((currentDrafts) => ({
      ...currentDrafts,
      [productId]: createProductDraft(product),
    }));
  };

  const updateProductDraft = (productId, field, value) => {
    setProductDrafts((currentDrafts) => ({
      ...currentDrafts,
      [productId]: {
        ...currentDrafts[productId],
        [field]: value,
      },
    }));
  };

  const saveProduct = async (product) => {
    const productId = getProductId(product);
    const draft = productDrafts[productId] || createProductDraft(product);
    const payload = {
      name: draft.name.trim(),
      price: parsePrice(draft.price),
      category: draft.category,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "상품 수정에 실패했습니다.");
      }

      setProducts((currentProducts) =>
        currentProducts.map((currentProduct) =>
          getProductId(currentProduct) === productId ? { ...currentProduct, ...payload } : currentProduct,
        ),
      );
      setEditingProductId("");
      setMessage("상품 정보가 수정되었습니다.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="admin-dashboard-shell product-manage-shell">
      <header className="admin-topbar">
        <strong>자운본 상품관리</strong>
        <div className="admin-top-actions">
          <button type="button" onClick={onBack}>
            관리자 센터
          </button>
          <button type="button" onClick={onProductCreateClick}>
            새 상품 등록
          </button>
        </div>
      </header>

      <section className="product-manage-panel" aria-label="상품 조회">
        <div className="product-manage-title">
          <h1>상품관리</h1>
          <div>
            <button type="button">가</button>
            <button type="button">가</button>
            <button type="button">가</button>
          </div>
        </div>

        <div className="product-manage-count">
          <strong>전체목록</strong>
          <span>|</span>
          <span>등록된 상품 {pagination.totalItems}건</span>
        </div>

        <div className="product-manage-toolbar">
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select defaultValue="상품명">
            <option>상품명</option>
            <option>상품코드</option>
          </select>
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          <button type="button">검색</button>
        </div>

        <div className="product-manage-actions">
          <button type="button" onClick={onProductCreateClick}>
            상품등록
          </button>
        </div>

        <div className="product-table-wrap">
          <table className="product-manage-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="전체 상품 선택"
                    checked={areAllVisibleProductsSelected}
                    onChange={toggleAllProducts}
                  />
                </th>
                <th>상품코드</th>
                <th>이미지</th>
                <th>상품명</th>
                <th>분류</th>
                <th>판매가격</th>
                <th>시중가격</th>
                <th>PC스킨</th>
                <th>순서</th>
                <th>판매</th>
                <th>품절</th>
                <th>조회</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product, index) => {
                const productId = getProductId(product);
                const isEditing = editingProductId === productId;
                const draft = productDrafts[productId] || createProductDraft(product);

                return (
                <tr key={productId}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`${product.name} 선택`}
                      checked={selectedProductIds.includes(productId)}
                      onChange={() => toggleProductSelection(productId)}
                    />
                  </td>
                  <td>{product.sku}</td>
                  <td>
                    {product.image?.url ? (
                      <img src={product.image.url} alt={product.name} />
                    ) : (
                      <span className="product-empty-thumb">이미지</span>
                    )}
                  </td>
                  <td>
                    <input
                      value={draft.name}
                      onChange={(event) => updateProductDraft(productId, "name", event.target.value)}
                      readOnly={!isEditing}
                    />
                  </td>
                  <td>
                    <select
                      value={draft.category}
                      onChange={(event) => updateProductDraft(productId, "category", event.target.value)}
                      disabled={!isEditing}
                    >
                      {categories.slice(1).map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      value={isEditing ? draft.price : formatPrice(product.price)}
                      onChange={(event) => updateProductDraft(productId, "price", event.target.value)}
                      readOnly={!isEditing}
                    />
                  </td>
                  <td>
                    <input defaultValue="0" readOnly />
                  </td>
                  <td>
                    <select defaultValue="선택" disabled>
                      <option>선택</option>
                      <option>기본</option>
                    </select>
                  </td>
                  <td>
                    <input defaultValue={index + 1} readOnly />
                  </td>
                  <td>
                    <input type="checkbox" defaultChecked aria-label={`${product.name} 판매`} />
                  </td>
                  <td>
                    <input type="checkbox" aria-label={`${product.name} 품절`} />
                  </td>
                  <td>{product.views || 0}</td>
                  <td>
                    {isEditing ? (
                      <button type="button" onClick={() => saveProduct(product)}>
                        저장
                      </button>
                    ) : (
                      <button type="button" onClick={() => startEditingProduct(product)}>
                        수정
                      </button>
                    )}
                    <button type="button">복사</button>
                    <button type="button">보기</button>
                  </td>
                </tr>
                );
              })}
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="13" className="product-empty-row">
                    {message || "조회된 상품이 없습니다."}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="product-manage-bottom-actions">
          <button type="button" onClick={handleDeleteSelected} disabled={selectedProductIds.length === 0}>
            선택삭제
          </button>
        </div>

        <div className="product-pagination" aria-label="상품 페이지네이션">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
            disabled={currentPage <= 1}
          >
            이전
          </button>
          <span>
            {pagination.page} / {pagination.totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.min(page + 1, pagination.totalPages))}
            disabled={currentPage >= pagination.totalPages}
          >
            다음
          </button>
        </div>
      </section>
    </main>
  );
}

export default ProductManagePage;
