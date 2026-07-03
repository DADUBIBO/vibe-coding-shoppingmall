const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

const Product = require("../src/models/Product");

const {
  createProduct,
  deleteProductById,
  getProductById,
  getProducts,
  updateProductById,
} = require("../src/controllers/product.controller");

const originalProductMethods = {};

const stubProductMethod = (methodName, implementation) => {
  if (!Object.hasOwn(originalProductMethods, methodName)) {
    originalProductMethods[methodName] = Product[methodName];
  }

  Product[methodName] = implementation;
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

const createProductDocument = (overrides = {}) => ({
  _id: "product-1",
  sku: "JA-001",
  name: "녹용",
  price: 120000,
  category: "본초관",
  image: {
    url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    public_id: "products/sample",
  },
  description: "귀한 약재입니다.",
  ...overrides,
});

afterEach(() => {
  for (const [methodName, implementation] of Object.entries(originalProductMethods)) {
    Product[methodName] = implementation;
  }
});

test("createProduct creates a product and returns 201", async () => {
  const req = { body: createProductDocument({ _id: undefined }) };
  const res = createMockResponse();
  let createPayload;

  stubProductMethod("create", async (payload) => {
    createPayload = payload;
    return createProductDocument(payload);
  });

  await createProduct(req, res, assert.fail);

  assert.deepEqual(createPayload, req.body);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.sku, "JA-001");
});

test("getProducts returns products sorted newest first", async () => {
  const req = {};
  const res = createMockResponse();
  let sortValue;

  stubProductMethod("find", () => ({
    sort: async (value) => {
      sortValue = value;
      return [createProductDocument(), createProductDocument({ _id: "product-2" })];
    },
  }));

  await getProducts(req, res, assert.fail);

  assert.deepEqual(sortValue, { createdAt: -1 });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.length, 2);
});

test("getProducts paginates products two at a time when requested", async () => {
  const req = { query: { page: "2", limit: "2" } };
  const res = createMockResponse();
  const calls = [];

  stubProductMethod("countDocuments", async () => 5);
  stubProductMethod("find", () => ({
    sort(value) {
      calls.push(["sort", value]);
      return this;
    },
    skip(value) {
      calls.push(["skip", value]);
      return this;
    },
    limit(value) {
      calls.push(["limit", value]);
      return [createProductDocument({ _id: "product-3" }), createProductDocument({ _id: "product-4" })];
    },
  }));

  await getProducts(req, res, assert.fail);

  assert.deepEqual(calls, [
    ["sort", { createdAt: -1 }],
    ["skip", 2],
    ["limit", 2],
  ]);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.pagination, {
    page: 2,
    limit: 2,
    totalItems: 5,
    totalPages: 3,
  });
  assert.equal(res.body.items.length, 2);
});

test("getProductById returns 404 when product does not exist", async () => {
  const req = { params: { id: "missing-product" } };
  const res = createMockResponse();

  stubProductMethod("findById", async () => null);

  await getProductById(req, res, assert.fail);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: "Product not found" });
});

test("updateProductById updates a product with validators", async () => {
  const req = {
    params: { id: "product-1" },
    body: { name: "홍삼", price: 99000 },
  };
  const res = createMockResponse();
  let updateArgs;

  stubProductMethod("findByIdAndUpdate", async (...args) => {
    updateArgs = args;
    return createProductDocument(req.body);
  });

  await updateProductById(req, res, assert.fail);

  assert.deepEqual(updateArgs, [
    "product-1",
    req.body,
    { new: true, runValidators: true },
  ]);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.name, "홍삼");
});

test("deleteProductById deletes a product and returns a confirmation message", async () => {
  const req = { params: { id: "product-1" } };
  const res = createMockResponse();
  let deletedId;

  stubProductMethod("findByIdAndDelete", async (id) => {
    deletedId = id;
    return createProductDocument();
  });

  await deleteProductById(req, res, assert.fail);

  assert.equal(deletedId, "product-1");
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { message: "Product deleted" });
});
