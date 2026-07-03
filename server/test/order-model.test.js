const assert = require("node:assert/strict");
const test = require("node:test");

const mongoose = require("mongoose");

const loadOrderModel = () => {
  try {
    return require("../src/models/Order");
  } catch (error) {
    if (error.code === "MODULE_NOT_FOUND" && error.message.includes("models")) {
      assert.fail("Order model should be defined");
    }

    throw error;
  }
};

const createOrderPayload = (overrides = {}) => ({
  order_number: "ORDER-20260628-0001",
  user: new mongoose.Types.ObjectId(),
  items: [
    {
      product: new mongoose.Types.ObjectId(),
      sku: "HB-001",
      name: "홍삼 세트",
      unit_price: 50000,
      quantity: 2,
      line_total: 100000,
    },
  ],
  shipping_address: {
    recipient_name: "김태현",
    phone: "010-1234-5678",
    postal_code: "12345",
    address_line1: "서울시 강남구 테헤란로",
    address_line2: "101호",
    delivery_message: "문 앞에 놓아주세요",
  },
  payment: {
    method: "card",
  },
  subtotal: 100000,
  shipping_fee: 3000,
  discount_amount: 0,
  total_amount: 103000,
  ...overrides,
});

test("order schema stores optional user, item snapshots, shipping address, and totals", () => {
  const Order = loadOrderModel();
  const paths = Order.schema.paths;
  const itemPaths = Order.schema.path("items").schema.paths;
  const shippingAddressPaths = Order.schema.path("shipping_address").schema.paths;

  assert.equal(paths.order_number.isRequired, true);
  assert.equal(paths.order_number.options.unique, true);
  assert.notEqual(paths.user.isRequired, true);
  assert.equal(paths.user.options.ref, "User");
  assert.notEqual(itemPaths.product.isRequired, true);
  assert.equal(itemPaths.product.options.ref, "Product");
  assert.equal(itemPaths.sku.isRequired, true);
  assert.equal(itemPaths.name.isRequired, true);
  assert.equal(itemPaths.unit_price.isRequired, true);
  assert.equal(itemPaths.quantity.isRequired, true);
  assert.equal(itemPaths.line_total.isRequired, true);
  assert.notEqual(shippingAddressPaths.recipient_name.isRequired, true);
  assert.notEqual(shippingAddressPaths.phone.isRequired, true);
  assert.notEqual(shippingAddressPaths.postal_code.isRequired, true);
  assert.notEqual(shippingAddressPaths.address_line1.isRequired, true);
  assert.equal(paths.payment.schema.paths.customer_transaction_id.instance, "String");
  assert.equal(paths.payment.schema.paths.provider_response.instance, "Mixed");
  assert.equal(paths.subtotal.isRequired, true);
  assert.equal(paths.total_amount.isRequired, true);
  assert.equal(Order.schema.options.timestamps, true);
});

test("order schema stores paid checkout snapshots even without a product object id", () => {
  const Order = loadOrderModel();
  const order = new Order(
    createOrderPayload({
      items: [
        {
          product: "fallback-product",
          sku: "FALLBACK-001",
          name: "포트원 결제 상품",
          unit_price: 30000,
          quantity: 1,
          line_total: 30000,
        },
      ],
      payment: {
        method: "card",
        status: "paid",
        provider: "portone",
        transaction_id: "payment-completed",
        customer_transaction_id: "payment-completed",
        provider_response: {
          paymentId: "payment-completed",
          txId: "tx-completed",
        },
      },
    }),
  );

  const error = order.validateSync();

  assert.equal(error, undefined);
  assert.equal(order.items[0].product, undefined);
  assert.equal(order.payment.customer_transaction_id, "payment-completed");
  assert.equal(order.payment.provider_response.paymentId, "payment-completed");
});

test("order schema allows guest orders without a user id", () => {
  const Order = loadOrderModel();
  const { user, ...guestOrderPayload } = createOrderPayload();
  const order = new Order(guestOrderPayload);
  const error = order.validateSync();

  assert.equal(user instanceof mongoose.Types.ObjectId, true);
  assert.equal(error, undefined);
});

test("order schema defaults order and payment status for a newly placed order", () => {
  const Order = loadOrderModel();
  const order = new Order(createOrderPayload());
  const error = order.validateSync();

  assert.equal(error, undefined);
  assert.equal(order.order_status, "pending");
  assert.equal(order.payment.status, "pending");
  assert.equal(order.shipping_fee, 3000);
  assert.equal(order.discount_amount, 0);
});

test("order schema validates status enums and positive money fields", () => {
  const Order = loadOrderModel();
  const order = new Order(
    createOrderPayload({
      order_status: "unknown",
      payment: {
        method: "card",
        status: "unknown",
      },
      items: [
        {
          product: new mongoose.Types.ObjectId(),
          sku: "HB-002",
          name: "테스트 상품",
          unit_price: -1,
          quantity: 0,
          line_total: -1,
        },
      ],
      subtotal: -1,
      shipping_fee: -1,
      discount_amount: -1,
      total_amount: -1,
    }),
  );

  const error = order.validateSync();

  assert.ok(error.errors.order_status);
  assert.ok(error.errors["payment.status"]);
  assert.ok(error.errors["items.0.unit_price"]);
  assert.ok(error.errors["items.0.quantity"]);
  assert.ok(error.errors["items.0.line_total"]);
  assert.ok(error.errors.subtotal);
  assert.ok(error.errors.shipping_fee);
  assert.ok(error.errors.discount_amount);
  assert.ok(error.errors.total_amount);
});

test("order schema normalizes order number and item sku", () => {
  const Order = loadOrderModel();
  const order = new Order(
    createOrderPayload({
      order_number: " order-20260628-0002 ",
      items: [
        {
          product: new mongoose.Types.ObjectId(),
          sku: " hb-002 ",
          name: "홍삼 절편",
          unit_price: 30000,
          quantity: 1,
          line_total: 30000,
        },
      ],
      subtotal: 30000,
      shipping_fee: 0,
      total_amount: 30000,
    }),
  );

  assert.equal(order.order_number, "ORDER-20260628-0002");
  assert.equal(order.items[0].sku, "HB-002");
});
