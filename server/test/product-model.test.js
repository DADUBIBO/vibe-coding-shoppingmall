const assert = require("node:assert/strict");
const test = require("node:test");

const Product = require("../src/models/Product");

const categories = [
  "본초관",
  "명품관",
  "인삼관",
  "홍삼관",
  "한방차",
  "웰빙관",
  "식품관",
];

test("product schema defines the required product registration fields", () => {
  const paths = Product.schema.paths;

  assert.equal(paths.sku.isRequired, true);
  assert.equal(paths.name.isRequired, true);
  assert.equal(paths.price.isRequired, true);
  assert.equal(paths.category.isRequired, true);
  assert.equal(paths["image.url"].isRequired, true);
  assert.equal(paths["image.public_id"].isRequired, true);
  assert.equal(paths.description.isRequired, true);
  assert.deepEqual(paths.category.enumValues, categories);
});

test("product schema keeps sku unique and normalized", () => {
  const skuPath = Product.schema.path("sku");
  const uniqueIndex = Product.schema
    .indexes()
    .some(([fields, options]) => fields.sku === 1 && options.unique === true);

  const product = new Product({
    sku: " ja-001 ",
    name: "녹용",
    price: 120000,
    category: "본초관",
    image: {
      url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      public_id: "products/sample",
    },
    description: "귀한 약재입니다.",
  });

  assert.equal(skuPath.options.unique, true);
  assert.equal(uniqueIndex, true);
  assert.equal(product.sku, "JA-001");
});

test("product schema rejects negative prices and unknown categories", () => {
  const product = new Product({
    sku: "JA-002",
    name: "테스트 상품",
    price: -1,
    category: "전체 카테고리",
    image: {
      url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      public_id: "products/sample",
    },
    description: "테스트 설명",
  });

  const error = product.validateSync();

  assert.ok(error.errors.price);
  assert.ok(error.errors.category);
});
