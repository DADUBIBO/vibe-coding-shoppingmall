const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

const Order = require("../src/models/Order");

const {
  createOrder,
  deleteOrderById,
  getOrderById,
  getOrders,
  updateOrderById,
} = require("../src/controllers/order.controller");

const originalOrderMethods = {};
const originalFetch = global.fetch;
const originalPortOneApiSecret = process.env.PORTONE_API_SECRET;
const originalPortOneRestApiSecret = process.env.PORTONE_REST_API_SECRET;

const stubOrderMethod = (methodName, implementation) => {
  if (!Object.hasOwn(originalOrderMethods, methodName)) {
    originalOrderMethods[methodName] = Order[methodName];
  }

  Order[methodName] = implementation;
};

const createMockResponse = () => ({
  body: undefined,
  statusCode: undefined,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

const createOrderDocument = (overrides = {}) => ({
  _id: "order-1",
  order_number: "ORDER-20260628-0001",
  user: "user-1",
  items: [
    {
      product: "product-1",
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
  },
  payment: {
    method: "card",
    status: "pending",
  },
  order_status: "pending",
  subtotal: 100000,
  shipping_fee: 3000,
  discount_amount: 0,
  total_amount: 103000,
  ...overrides,
});

afterEach(() => {
  for (const [methodName, implementation] of Object.entries(originalOrderMethods)) {
    Order[methodName] = implementation;
  }

  global.fetch = originalFetch;

  if (originalPortOneApiSecret === undefined) {
    delete process.env.PORTONE_API_SECRET;
  } else {
    process.env.PORTONE_API_SECRET = originalPortOneApiSecret;
  }

  if (originalPortOneRestApiSecret === undefined) {
    delete process.env.PORTONE_REST_API_SECRET;
  } else {
    process.env.PORTONE_REST_API_SECRET = originalPortOneRestApiSecret;
  }
});

test("createOrder creates an order and returns 201", async () => {
  const req = { body: createOrderDocument({ _id: undefined }) };
  const res = createMockResponse();
  let createPayload;

  stubOrderMethod("findOne", async () => null);
  stubOrderMethod("create", async (payload) => {
    createPayload = payload;
    return createOrderDocument(payload);
  });

  await createOrder(req, res, assert.fail);

  assert.deepEqual(createPayload, req.body);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.order_number, "ORDER-20260628-0001");
});

test("createOrder rejects duplicate order numbers before creating", async () => {
  const req = { body: createOrderDocument({ _id: undefined }) };
  const res = createMockResponse();
  let createCalled = false;

  stubOrderMethod("findOne", async (query) => {
    assert.deepEqual(query, {
      $or: [{ order_number: "ORDER-20260628-0001" }],
    });
    return createOrderDocument();
  });
  stubOrderMethod("create", async () => {
    createCalled = true;
  });

  await createOrder(req, res, assert.fail);

  assert.equal(createCalled, false);
  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.body, { message: "Duplicate order already exists" });
});

test("createOrder rejects duplicate payment transaction ids before creating", async () => {
  const req = {
    body: createOrderDocument({
      _id: undefined,
      order_number: "ORDER-20260628-0002",
      payment: {
        method: "card",
        status: "paid",
        transaction_id: "payment-duplicated",
      },
    }),
  };
  const res = createMockResponse();
  let createCalled = false;

  stubOrderMethod("findOne", async (query) => {
    assert.deepEqual(query, {
      $or: [
        { order_number: "ORDER-20260628-0002" },
        { "payment.transaction_id": "payment-duplicated" },
      ],
    });
    return createOrderDocument();
  });
  stubOrderMethod("create", async () => {
    createCalled = true;
  });

  await createOrder(req, res, assert.fail);

  assert.equal(createCalled, false);
  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.body, { message: "Duplicate order already exists" });
});

test("createOrder verifies a paid PortOne payment before creating", async () => {
  process.env.PORTONE_API_SECRET = "test-secret";

  const req = {
    body: createOrderDocument({
      _id: undefined,
      payment: {
        method: "card",
        status: "paid",
        provider: "portone",
        transaction_id: "payment-verified",
      },
    }),
  };
  const res = createMockResponse();
  let fetchArgs;
  let createPayload;

  stubOrderMethod("findOne", async () => null);
  stubOrderMethod("create", async (payload) => {
    createPayload = payload;
    return createOrderDocument(payload);
  });

  global.fetch = async (...args) => {
    fetchArgs = args;
    return {
      ok: true,
      json: async () => ({
        status: "PAID",
        amount: {
          total: 103000,
        },
        paidAt: "2026-06-30T12:00:00.000Z",
      }),
    };
  };

  await createOrder(req, res, assert.fail);

  assert.equal(fetchArgs[0], "https://api.portone.io/payments/payment-verified");
  assert.equal(fetchArgs[1].headers.Authorization, "PortOne test-secret");
  assert.equal(createPayload.payment.status, "paid");
  assert.equal(createPayload.payment.provider, "portone");
  assert.equal(createPayload.payment.customer_transaction_id, "payment-verified");
  assert.equal(createPayload.payment.paid_at, "2026-06-30T12:00:00.000Z");
  assert.equal(res.statusCode, 201);
});

test("createOrder saves completed PortOne orders when only the V1 REST secret is configured", async () => {
  delete process.env.PORTONE_API_SECRET;
  process.env.PORTONE_REST_API_SECRET = "rest-secret";

  const req = {
    body: createOrderDocument({
      _id: undefined,
      payment: {
        method: "card",
        status: "paid",
        transaction_id: "payment-rest-secret",
      },
    }),
  };
  const res = createMockResponse();
  let createPayload;
  let fetchCalled = false;

  stubOrderMethod("findOne", async () => null);
  stubOrderMethod("create", async (payload) => {
    createPayload = payload;
    return createOrderDocument(payload);
  });

  global.fetch = async () => {
    fetchCalled = true;
  };

  await createOrder(req, res, assert.fail);

  assert.equal(fetchCalled, false);
  assert.equal(createPayload.payment.status, "paid");
  assert.equal(createPayload.payment.provider, "portone");
  assert.equal(createPayload.payment.transaction_id, "payment-rest-secret");
  assert.equal(createPayload.payment.customer_transaction_id, "payment-rest-secret");
  assert.equal(res.statusCode, 201);
});

test("createOrder saves completed PortOne orders when verification authorization fails", async () => {
  process.env.PORTONE_API_SECRET = "wrong-v2-secret";

  const req = {
    body: createOrderDocument({
      _id: undefined,
      payment: {
        method: "card",
        status: "paid",
        transaction_id: "payment-unauthorized",
      },
    }),
  };
  const res = createMockResponse();
  let createPayload;

  stubOrderMethod("findOne", async () => null);
  stubOrderMethod("create", async (payload) => {
    createPayload = payload;
    return createOrderDocument(payload);
  });

  global.fetch = async () => ({
    ok: false,
    status: 401,
  });

  await createOrder(req, res, assert.fail);

  assert.equal(createPayload.payment.status, "paid");
  assert.equal(createPayload.payment.provider, "portone");
  assert.equal(createPayload.payment.transaction_id, "payment-unauthorized");
  assert.equal(createPayload.payment.customer_transaction_id, "payment-unauthorized");
  assert.equal(res.statusCode, 201);
});

test("createOrder rejects paid orders when the verified PortOne amount differs", async () => {
  process.env.PORTONE_API_SECRET = "test-secret";

  const req = {
    body: createOrderDocument({
      _id: undefined,
      payment: {
        method: "card",
        status: "paid",
        transaction_id: "payment-wrong-amount",
      },
    }),
  };
  const res = createMockResponse();
  let createCalled = false;

  stubOrderMethod("findOne", async () => null);
  stubOrderMethod("create", async () => {
    createCalled = true;
  });

  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      status: "PAID",
      amount: {
        total: 1000,
      },
    }),
  });

  await createOrder(req, res, assert.fail);

  assert.equal(createCalled, false);
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { message: "Payment amount does not match order total" });
});

test("getOrders returns orders sorted newest first", async () => {
  const req = {};
  const res = createMockResponse();
  let sortValue;

  stubOrderMethod("find", () => ({
    sort: async (value) => {
      sortValue = value;
      return [createOrderDocument(), createOrderDocument({ _id: "order-2" })];
    },
  }));

  await getOrders(req, res, assert.fail);

  assert.deepEqual(sortValue, { createdAt: -1 });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.length, 2);
});

test("getOrderById returns 404 when order does not exist", async () => {
  const req = { params: { id: "missing-order" } };
  const res = createMockResponse();

  stubOrderMethod("findById", async () => null);

  await getOrderById(req, res, assert.fail);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: "Order not found" });
});

test("updateOrderById updates an order with validators", async () => {
  const req = {
    params: { id: "order-1" },
    body: {
      payment: {
        method: "card",
        status: "paid",
      },
      order_status: "confirmed",
    },
  };
  const res = createMockResponse();
  let updateArgs;

  stubOrderMethod("findByIdAndUpdate", async (...args) => {
    updateArgs = args;
    return createOrderDocument(req.body);
  });

  await updateOrderById(req, res, assert.fail);

  assert.deepEqual(updateArgs, [
    "order-1",
    req.body,
    { new: true, runValidators: true },
  ]);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.payment.status, "paid");
});

test("deleteOrderById deletes an order and returns a confirmation message", async () => {
  const req = { params: { id: "order-1" } };
  const res = createMockResponse();
  let deletedId;

  stubOrderMethod("findByIdAndDelete", async (id) => {
    deletedId = id;
    return createOrderDocument();
  });

  await deleteOrderById(req, res, assert.fail);

  assert.equal(deletedId, "order-1");
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { message: "Order deleted" });
});
