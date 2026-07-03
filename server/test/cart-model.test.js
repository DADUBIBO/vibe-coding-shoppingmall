const assert = require("node:assert/strict");
const test = require("node:test");

const mongoose = require("mongoose");

const loadCartModel = () => {
  try {
    return require("../src/models/Cart");
  } catch (error) {
    if (error.code === "MODULE_NOT_FOUND" && error.message.includes("models")) {
      assert.fail("Cart model should be defined");
    }

    throw error;
  }
};

test("cart schema stores a user-owned list of product items", () => {
  const Cart = loadCartModel();
  const paths = Cart.schema.paths;
  const itemPaths = Cart.schema.path("items").schema.paths;

  assert.equal(paths.user.isRequired, true);
  assert.equal(paths.user.options.ref, "User");
  assert.equal(itemPaths.product.isRequired, true);
  assert.equal(itemPaths.product.options.ref, "Product");
  assert.equal(itemPaths.quantity.isRequired, true);
  assert.equal(itemPaths.quantity.options.default, 1);
  assert.equal(itemPaths.quantity.options.min, 1);
  assert.equal(Cart.schema.options.timestamps, true);
});

test("cart schema keeps one cart per user and rejects invalid quantities", () => {
  const Cart = loadCartModel();
  const uniqueUserIndex = Cart.schema
    .indexes()
    .some(([fields, options]) => fields.user === 1 && options.unique === true);
  const cart = new Cart({
    user: new mongoose.Types.ObjectId(),
    items: [
      {
        product: new mongoose.Types.ObjectId(),
        quantity: 0,
      },
    ],
  });

  const error = cart.validateSync();

  assert.equal(uniqueUserIndex, true);
  assert.ok(error.errors["items.0.quantity"]);
});

test("cart items default quantity to one", () => {
  const Cart = loadCartModel();
  const cart = new Cart({
    user: new mongoose.Types.ObjectId(),
    items: [
      {
        product: new mongoose.Types.ObjectId(),
      },
    ],
  });
  const error = cart.validateSync();

  assert.equal(error, undefined);
  assert.equal(cart.items[0].quantity, 1);
});
