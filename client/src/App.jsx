import { useEffect, useState } from "react";

import AdminPage from "./components/AdminPage.jsx";
import CartPage from "./components/CartPage.jsx";
import HomePage from "./components/HomePage.jsx";
import LoginPage from "./components/LoginPage.jsx";
import OrderPage from "./components/OrderPage.jsx";
import OrderManagePage from "./components/OrderManagePage.jsx";
import OrderSuccessPage from "./components/OrderSuccessPage.jsx";
import ProductCreatePage from "./components/ProductCreatePage.jsx";
import ProductDetailPage from "./components/ProductDetailPage.jsx";
import ProductManagePage from "./components/ProductManagePage.jsx";
import SignupPage from "./components/SignupPage.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const getStoredUser = () => {
  const storedUser =
    localStorage.getItem("authUser") || sessionStorage.getItem("authUser");

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem("authUser");
    sessionStorage.removeItem("authUser");
    return null;
  }
};

const getUserId = (user) => user?._id || user?.id || "";

const getProductId = (product) => product?._id || product?.id || product?.product || "";

const getCartUserId = (cart) => {
  if (!cart?.user) {
    return "";
  }

  return typeof cart.user === "object" ? cart.user._id || cart.user.id || "" : cart.user;
};

const getCartItemProductId = (item) => {
  if (!item?.product) {
    return "";
  }

  return typeof item.product === "object"
    ? item.product._id || item.product.id || ""
    : item.product;
};

const countCartItems = (cart) =>
  Array.isArray(cart?.items)
    ? cart.items.reduce((total, item) => total + Math.max(Number(item.quantity) || 0, 0), 0)
    : 0;

const countCartItemList = (items) =>
  Array.isArray(items)
    ? items.reduce((total, item) => total + Math.max(Number(item.quantity) || 0, 0), 0)
    : 0;

const buildProductLookup = (products) => {
  const lookup = new Map();

  for (const product of products) {
    const productId = getProductId(product);

    if (productId) {
      lookup.set(productId, product);
    }
  }

  return lookup;
};

const normalizeCartItems = (cart, products = []) => {
  const productLookup = buildProductLookup(products);

  if (!Array.isArray(cart?.items)) {
    return [];
  }

  return cart.items.map((item) => {
    const productId = getCartItemProductId(item);
    const product =
      typeof item.product === "object" ? item.product : productLookup.get(productId);

    return {
      id: productId,
      imageUrl: product?.image?.url || product?.imageUrl || "",
      name: product?.name || "상품 정보 확인 중",
      price: product?.price || product?.rawPrice || null,
      product: productId,
      quantity: Math.max(Number(item.quantity) || 1, 1),
    };
  });
};

const normalizeCheckoutProduct = (product, quantity = 1) => ({
  id: getProductId(product),
  imageUrl: product?.image?.url || product?.imageUrl || "",
  name: product?.name || "상품 정보 확인 중",
  price: product?.rawPrice ?? product?.price ?? null,
  product: getProductId(product),
  quantity: Math.max(Number(quantity) || 1, 1),
});

const mergeGuestCartItem = (cartItems, product, quantity) => {
  const productId = getProductId(product);
  const addedQuantity = Math.max(Number(quantity) || 1, 1);
  let hasExistingItem = false;
  const nextCartItems = cartItems.map((item) => {
    const itemProductId = item.id || item.product;

    if (itemProductId === productId) {
      hasExistingItem = true;

      return {
        ...item,
        quantity: Math.max(Number(item.quantity) || 0, 0) + addedQuantity,
      };
    }

    return item;
  });

  if (!hasExistingItem) {
    nextCartItems.push(normalizeCheckoutProduct(product, addedQuantity));
  }

  return nextCartItems;
};

const buildCartSaveItems = (items) =>
  items
    .map((item) => ({
      product: item.product || item.id,
      quantity: Math.max(Number(item.quantity) || 1, 1),
    }))
    .filter((item) => item.product);

function App() {
  const [page, setPage] = useState("home");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [user, setUser] = useState(getStoredUser);
  const [cartItems, setCartItems] = useState([]);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [checkoutBackPage, setCheckoutBackPage] = useState("home");
  const [orderSuccessInfo, setOrderSuccessInfo] = useState(null);
  const displayedCartItems = cartItems;
  const displayedCartItemCount = cartItemCount;

  useEffect(() => {
    const userId = getUserId(user);
    let isMounted = true;

    if (!userId) {
      return () => {
        isMounted = false;
      };
    }

    const fetchCartItemCount = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/carts`);

        if (!response.ok) {
          throw new Error("Failed to fetch carts");
        }

        const carts = await response.json();
        const userCart = Array.isArray(carts)
          ? carts.find((cart) => getCartUserId(cart) === userId)
          : null;
        const productsResponse = await fetch(`${API_BASE_URL}/products`);
        const products = productsResponse.ok ? await productsResponse.json() : [];
        const productList = Array.isArray(products.items) ? products.items : products;

        if (isMounted) {
          setCartItemCount(countCartItems(userCart));
          setCartItems(normalizeCartItems(userCart, productList));
        }
      } catch {
        if (isMounted) {
          setCartItemCount(0);
          setCartItems([]);
        }
      }
    };

    fetchCartItemCount();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const addProductToCart = async (product, quantity) => {
    const userId = getUserId(user);
    const productId = getProductId(product);

    if (!productId) {
      window.alert("상품 정보를 확인할 수 없습니다.");
      return;
    }

    if (!userId) {
      const nextGuestCartItems = mergeGuestCartItem(cartItems, product, quantity);

      setCartItems(nextGuestCartItems);
      setCartItemCount(countCartItemList(nextGuestCartItems));
      window.alert("장바구니에 상품을 담았습니다.");
      return;
    }

    try {
      const cartsResponse = await fetch(`${API_BASE_URL}/carts`);

      if (!cartsResponse.ok) {
        throw new Error("Failed to fetch carts");
      }

      const carts = await cartsResponse.json();
      const existingCart = Array.isArray(carts)
        ? carts.find((cart) => getCartUserId(cart) === userId)
        : null;
      const addedQuantity = Math.max(Number(quantity) || 1, 1);
      let hasExistingItem = false;
      const items = (Array.isArray(existingCart?.items) ? existingCart.items : [])
        .map((item) => {
          const itemProductId = getCartItemProductId(item);
          const itemQuantity = Math.max(Number(item.quantity) || 0, 0);

          if (itemProductId === productId) {
            hasExistingItem = true;
            return {
              product: itemProductId,
              quantity: itemQuantity + addedQuantity,
            };
          }

          return {
            product: itemProductId,
            quantity: Math.max(itemQuantity, 1),
          };
        })
        .filter((item) => item.product);

      if (!hasExistingItem) {
        items.push({
          product: productId,
          quantity: addedQuantity,
        });
      }

      const response = await fetch(
        `${API_BASE_URL}/carts${existingCart ? `/${existingCart._id}` : ""}`,
        {
          method: existingCart ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user: userId,
            items,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to save cart");
      }

      const savedCart = await response.json();

      setCartItemCount(countCartItems(savedCart));
      setCartItems(normalizeCartItems(savedCart, [product, ...cartItems]));
      window.alert("장바구니에 상품을 담았습니다.");
    } catch {
      window.alert("장바구니에 상품을 담지 못했습니다.");
    }
  };

  const saveCartItems = async (nextCartItems) => {
    const previousCartItems = cartItems;
    const userId = getUserId(user);

    setCartItems(nextCartItems);
    setCartItemCount(countCartItemList(nextCartItems));

    if (!userId) {
      return;
    }

    try {
      const cartsResponse = await fetch(`${API_BASE_URL}/carts`);

      if (!cartsResponse.ok) {
        throw new Error("Failed to fetch carts");
      }

      const carts = await cartsResponse.json();
      const existingCart = Array.isArray(carts)
        ? carts.find((cart) => getCartUserId(cart) === userId)
        : null;
      const response = await fetch(
        `${API_BASE_URL}/carts${existingCart ? `/${existingCart._id}` : ""}`,
        {
          method: existingCart ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user: userId,
            items: buildCartSaveItems(nextCartItems),
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to save cart");
      }

      const savedCart = await response.json();

      setCartItemCount(countCartItems(savedCart));
      setCartItems(normalizeCartItems(savedCart, nextCartItems));
    } catch {
      setCartItems(previousCartItems);
      setCartItemCount(countCartItemList(previousCartItems));
      window.alert("장바구니 변경사항을 저장하지 못했습니다.");
    }
  };

  const updateCartItemQuantity = (targetItem, quantity) => {
    const targetItemId = targetItem?.id || targetItem?.product;

    if (!targetItemId) {
      return;
    }

    const nextQuantity = Math.max(Number(quantity) || 1, 1);
    const nextCartItems = cartItems.map((item) =>
      (item.id || item.product) === targetItemId
        ? { ...item, quantity: nextQuantity }
        : item,
    );

    saveCartItems(nextCartItems);
  };

  const removeCartItem = (targetItem) => {
    const targetItemId = targetItem?.id || targetItem?.product;

    if (!targetItemId) {
      return;
    }

    saveCartItems(
      cartItems.filter((item) => (item.id || item.product) !== targetItemId),
    );
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("authUser");

    setUser(null);
    setCartItems([]);
    setCartItemCount(0);
    setPage("home");
  };

  const goHome = () => {
    setSelectedProduct(null);
    setPage("home");
  };

  const openOrderPage = (itemsOrProduct, quantity) => {
    const nextCheckoutItems = Array.isArray(itemsOrProduct)
      ? itemsOrProduct
      : [normalizeCheckoutProduct(itemsOrProduct, quantity)];

    if (nextCheckoutItems.length === 0) {
      window.alert("주문할 상품을 선택해주세요.");
      return;
    }

    setCheckoutItems(nextCheckoutItems);
    setCheckoutBackPage(page);
    setPage("order");
  };

  const openOrderSuccessPage = (order) => {
    setOrderSuccessInfo(order);
    setCheckoutItems([]);
    setPage("order-success");
  };

  if (page === "signup") {
    return <SignupPage onBack={goHome} />;
  }

  if (page === "login") {
    return (
      <LoginPage
        onBack={goHome}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setPage("home");
        }}
      />
    );
  }

  if (page === "admin") {
    return (
      <AdminPage
        user={user}
        onBack={goHome}
        onLogout={logout}
        onOrderManageClick={() => setPage("order-manage")}
        onProductCreateClick={() => setPage("product-create")}
        onProductManageClick={() => setPage("product-manage")}
      />
    );
  }

  if (page === "product-create") {
    return <ProductCreatePage onBack={() => setPage("admin")} onProductManageClick={() => setPage("product-manage")} />;
  }

  if (page === "product-manage") {
    return <ProductManagePage onBack={() => setPage("admin")} onProductCreateClick={() => setPage("product-create")} />;
  }

  if (page === "order-manage") {
    return <OrderManagePage onBack={() => setPage("admin")} />;
  }

  if (page === "product-detail") {
    return (
      <ProductDetailPage
        product={selectedProduct}
        onAddToCart={addProductToCart}
        onBack={goHome}
        onCheckout={openOrderPage}
      />
    );
  }

  if (page === "cart") {
    return (
      <CartPage
        cartItemCount={displayedCartItemCount}
        cartItems={displayedCartItems}
        onBack={goHome}
        onCheckout={openOrderPage}
        onQuantityChange={updateCartItemQuantity}
        onRemoveItem={removeCartItem}
      />
    );
  }

  if (page === "order") {
    return (
      <OrderPage
        items={checkoutItems}
        onBack={() => setPage(checkoutBackPage)}
        onOrderSuccess={openOrderSuccessPage}
        user={user}
      />
    );
  }

  if (page === "order-success") {
    return <OrderSuccessPage order={orderSuccessInfo} onBack={goHome} />;
  }

  return (
    <HomePage
      cartItemCount={displayedCartItemCount}
      user={user}
      onAdminClick={() => setPage("admin")}
      onCartClick={() => setPage("cart")}
      onLoginClick={() => setPage("login")}
      onLogoutClick={logout}
      onProductClick={(product) => {
        setSelectedProduct(product);
        setPage("product-detail");
      }}
      onSignupClick={() => setPage("signup")}
    />
  );
}

export default App;
