import { useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const categories = ["본초관", "명품관", "인삼관", "홍삼관", "한방차", "웰빙관", "식품관"];

const categorySkuPrefixes = {
  본초관: "BON",
  명품관: "PRE",
  인삼관: "INS",
  홍삼관: "HGS",
  한방차: "TEA",
  웰빙관: "WEL",
  식품관: "FOD",
};

const createSku = (category) => {
  const prefix = categorySkuPrefixes[category] || "PRD";
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();

  return `${prefix}-${timePart}-${randomPart}`;
};

const cloudinaryWidgetScriptSrc = "https://widget.cloudinary.com/v2.0/global/all.js";
const cloudinaryCloudNameEnvKey = "VITE_CLOUDINARY_CLOUD_NAME";
const cloudinaryUploadPresetEnvKey = "VITE_CLOUDINARY_UPLOAD_PRESET";

const getCloudinaryConfig = () => ({
  cloudName: import.meta.env[cloudinaryCloudNameEnvKey]?.trim(),
  uploadPreset: import.meta.env[cloudinaryUploadPresetEnvKey]?.trim(),
});

const buildProductPayload = (formData) => ({
  sku: String(formData.get("sku")).trim().toUpperCase(),
  name: String(formData.get("name")).trim(),
  price: Number(formData.get("price")),
  category: String(formData.get("category")).trim(),
  image: {
    url: String(formData.get("imageUrl")).trim(),
    public_id: String(formData.get("imagePublicId")).trim(),
  },
  description: String(formData.get("description")).trim(),
});

const validateProductPayload = (payload) => {
  if (!payload.sku || !payload.name || !payload.category || !payload.description) {
    throw new Error("필수 상품 정보를 입력해주세요.");
  }

  if (!Number.isFinite(payload.price) || payload.price < 0) {
    throw new Error("판매가를 올바르게 입력해주세요.");
  }

  if (!payload.image.url || !payload.image.public_id) {
    throw new Error("상품 이미지를 Cloudinary로 업로드해주세요.");
  }
};

const createProduct = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "상품 등록에 실패했습니다.");
  }

  return data;
};

const loadCloudinaryWidgetScript = () =>
  new Promise((resolve, reject) => {
    if (window.cloudinary?.createUploadWidget) {
      resolve(window.cloudinary);
      return;
    }

    const existingScript = document.querySelector(`script[src="${cloudinaryWidgetScriptSrc}"]`);

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.cloudinary), { once: true });
      existingScript.addEventListener("error", reject, { once: true });
      return;
    }

    const script = document.createElement("script");

    script.src = cloudinaryWidgetScriptSrc;
    script.async = true;
    script.addEventListener("load", () => resolve(window.cloudinary), { once: true });
    script.addEventListener("error", reject, { once: true });
    document.body.appendChild(script);
  });

function ProductCreatePage({ onBack, onProductManageClick }) {
  const [category, setCategory] = useState(categories[0]);
  const [imageUrl, setImageUrl] = useState("");
  const [imagePublicId, setImagePublicId] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [isUploadLoading, setIsUploadLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [sku, setSku] = useState(() => createSku(categories[0]));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const payload = buildProductPayload(new FormData(form));

    try {
      setIsSubmitting(true);
      setSubmitMessage("");
      validateProductPayload(payload);
      await createProduct(payload);

      form.reset();
      setCategory(categories[0]);
      setImageUrl("");
      setImagePublicId("");
      setUploadStatus("");
      setSku(createSku(categories[0]));
      window.alert("상품등록 완료");
    } catch (error) {
      setSubmitMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategoryChange = (event) => {
    const nextCategory = event.target.value;

    setCategory(nextCategory);
    setSku(createSku(nextCategory));
  };

  const regenerateSku = () => {
    setSku(createSku(category));
  };

  const openCloudinaryWidget = async () => {
    const { cloudName, uploadPreset } = getCloudinaryConfig();

    setUploadStatus("");

    if (!cloudName || !uploadPreset) {
      setUploadStatus(`${cloudinaryCloudNameEnvKey}, ${cloudinaryUploadPresetEnvKey} 값을 .env에 먼저 설정해주세요.`);
      return;
    }

    try {
      setIsUploadLoading(true);
      const cloudinary = await loadCloudinaryWidgetScript();

      const widget = cloudinary.createUploadWidget(
        {
          cloudName,
          uploadPreset,
          folder: "zayunbon-products",
          maxFiles: 1,
          multiple: false,
          resourceType: "image",
          sources: ["local", "url", "camera"],
        },
        (error, result) => {
          if (error) {
            setUploadStatus("이미지 업로드 중 문제가 발생했습니다.");
            return;
          }

          if (result.event === "success") {
            setImageUrl(result.info.secure_url);
            setImagePublicId(result.info.public_id);
            setUploadStatus("Cloudinary 업로드가 완료되었습니다.");
          }
        },
      );

      widget.open();
    } catch {
      setUploadStatus("Cloudinary 업로드 위젯을 불러오지 못했습니다.");
    } finally {
      setIsUploadLoading(false);
    }
  };

  return (
    <main className="admin-dashboard-shell product-create-shell">
      <header className="admin-topbar">
        <strong>자운본 상품 등록</strong>
        <div className="admin-top-actions">
          <button type="button" onClick={onBack}>
            관리자 페이지
          </button>
        </div>
      </header>

      <section className="product-create-panel" aria-label="상품 등록">
        <div className="product-section-title">
          <span>기본 정보</span>
        </div>

        <form className="product-create-form" onSubmit={handleSubmit}>
          <div className="product-form-row">
            <label htmlFor="product-name">
              상품명 <em>(필수)</em>
            </label>
            <div className="product-field-stack">
              <input
                id="product-name"
                name="name"
                placeholder="예시) 자운본 녹용 진액"
                maxLength={250}
                required
              />
              <small>0 / 250</small>
            </div>
          </div>

          <div className="product-form-row">
            <label htmlFor="product-sku">
              SKU <em>(필수)</em>
            </label>
            <div className="product-inline-fields">
              <input id="product-sku" name="sku" value={sku} readOnly required />
              <button type="button" onClick={regenerateSku}>
                SKU 재생성
              </button>
            </div>
          </div>

          <div className="product-form-row">
            <label htmlFor="product-price">
              판매가 <em>(필수)</em>
            </label>
            <div className="product-inline-fields">
              <input id="product-price" name="price" type="number" min="0" placeholder="0" required />
              <span>원</span>
            </div>
          </div>

          <div className="product-form-row">
            <label htmlFor="product-category">
              카테고리 <em>(필수)</em>
            </label>
            <select id="product-category" name="category" value={category} onChange={handleCategoryChange}>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="product-form-row">
            <label htmlFor="product-summary">상품 요약설명</label>
            <div className="product-field-stack">
              <input id="product-summary" name="summary" placeholder="상품의 핵심 문구를 입력하세요" />
              <small>0 / 255</small>
            </div>
          </div>

          <div className="product-form-row product-form-row-tall">
            <label htmlFor="product-description">
              상품 설명 <em>(필수)</em>
            </label>
            <textarea
              id="product-description"
              name="description"
              placeholder="상품 상세 설명을 입력하세요."
              rows="5"
              required
            />
          </div>

          <div className="product-form-row product-form-row-tall">
            <label>
              이미지 <em>(필수)</em>
            </label>
            <div className="product-image-area">
              <div className="product-inline-fields">
                <input
                  name="imageUrl"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="Cloudinary 이미지 URL"
                  required
                />
                <input
                  name="imagePublicId"
                  value={imagePublicId}
                  onChange={(event) => setImagePublicId(event.target.value)}
                  placeholder="Cloudinary public_id"
                  required
                />
                <button type="button" onClick={openCloudinaryWidget} disabled={isUploadLoading}>
                  {isUploadLoading ? "불러오는 중" : "Cloudinary 업로드"}
                </button>
              </div>
              <div className="product-image-grid">
                <figure className="product-image-upload">
                  {imageUrl ? (
                    <img src={imageUrl} alt="이미지 미리보기" />
                  ) : (
                    <span>+</span>
                  )}
                  <figcaption>이미지 미리보기</figcaption>
                </figure>
                <figure className="product-image-upload">
                  <span>+</span>
                  <figcaption>목록 이미지</figcaption>
                </figure>
                <figure className="product-image-upload">
                  <span>+</span>
                  <figcaption>상세 이미지</figcaption>
                </figure>
                <figure className="product-image-upload">
                  <span>+</span>
                  <figcaption>추가 이미지</figcaption>
                </figure>
              </div>
              <small>
                Cloudinary 업로드 후 생성된 URL과 public_id가 자동으로 입력됩니다.
                {uploadStatus ? <span className="product-upload-status">{uploadStatus}</span> : null}
              </small>
            </div>
          </div>

          <div className="product-form-actions">
            <button type="button" onClick={onBack}>
              취소
            </button>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "등록 중" : "상품 등록"}
            </button>
            <button type="button" onClick={onProductManageClick}>
              상품관리
            </button>
          </div>
          {submitMessage ? <p className="product-form-message">{submitMessage}</p> : null}
        </form>
      </section>
    </main>
  );
}

export default ProductCreatePage;
