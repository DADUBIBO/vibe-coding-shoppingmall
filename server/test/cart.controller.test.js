const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

const Cart = require("../src/models/Cart");

const {
  createCart,
  deleteCartById,
  getCartById,
  getCarts,
  updateCartById,
} = require("../src/controllers/cart.controller");

const originalCartMethods = {};

const stubCartMethod = (methodName, implementation) => {
  if (!Object.hasOwn(originalCartMethods, methodName)) {
    originalCartMethods[methodName] = Cart[methodName];
  }

  Cart[methodName] = implementation;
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

const createCartDocument = (overrides = {}) => ({
  _id: "cart-1",
  user: "user-1",
  items: [
    {
      product: "product-1",
      quantity: 2,
    },
  ],
  ...overrides,
});

afterEach(() => {
  for (const [methodName, implementation] of Object.entries(originalCartMethods)) {
    Cart[methodName] = implementation;
  }
});

test("createCart creates a cart and returns 201", async () => {
  const req = { body: createCartDocument({ _id: undefined }) };
  const res = createMockResponse();
  let createPayload;

  stubCartMethod("create", async (payload) => {
    createPayload = payload;
    return createCartDocument(payload);
  });

  await createCart(req, res, assert.fail);

  assert.deepEqual(createPayload, req.body);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.user, "user-1");
});

test("getCarts returns carts sorted newest first", async () => {
  const req = {};
  const res = createMockResponse();
  let sortValue;

  stubCartMethod("find", () => ({
    sort: async (value) => {
      sortValue = value;
      return [createCartDocument(), createCartDocument({ _id: "cart-2" })];
    },
  }));

  await getCarts(req, res, assert.fail);

  assert.deepEqual(sortValue, { createdAt: -1 });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.length, 2);
});

test("getCartById returns 404 when cart does not exist", async () => {
  const req = { params: { id: "missing-cart" } };
  const res = createMockResponse();

  stubCartMethod("findById", async () => null);

  await getCartById(req, res, assert.fail);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: "Cart not found" });
});

test("updateCartById updates a cart with validators", async () => {
  const req = {
    params: { id: "cart-1" },
    body: { items: [{ product: "product-2", quantity: 3 }] },
  };
  const res = createMockResponse();
  let updateArgs;

  stubCartMethod("findByIdAndUpdate", async (...args) => {
    updateArgs = args;
    return createCartDocument(req.body);
  });

  await updateCartById(req, res, assert.fail);

  assert.deepEqual(updateArgs, [
    "cart-1",
    req.body,
    { new: true, runValidators: true },
  ]);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.items[0].quantity, 3);
});

test("deleteCartById deletes a cart and returns a confirmation message", async () => {
  const req = { params: { id: "cart-1" } };
  const res = createMockResponse();
  let deletedId;

  stubCartMethod("findByIdAndDelete", async (id) => {
    deletedId = id;
    return createCartDocument();
  });

  await deleteCartById(req, res, assert.fail);

  assert.equal(deletedId, "cart-1");
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { message: "Cart deleted" });
});
