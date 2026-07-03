const assert = require("node:assert/strict");
const test = require("node:test");

const User = require("../src/models/User");

test("requires email, name, password, and user_type", () => {
  const user = new User({});
  const error = user.validateSync();

  assert.equal(error.errors.email.kind, "required");
  assert.equal(error.errors.name.kind, "required");
  assert.equal(error.errors.password.kind, "required");
  assert.equal(error.errors.user_type.kind, "required");
});

test("allows only customer, admin, and seller user types", () => {
  const user = new User({
    email: "test@example.com",
    name: "Test User",
    password: "password123",
    user_type: "manager",
  });
  const error = user.validateSync();

  assert.equal(error.errors.user_type.kind, "enum");
});

test("accepts customer user type and enables timestamps", () => {
  const user = new User({
    email: "test@example.com",
    name: "Test User",
    password: "password123",
    user_type: "customer",
  });
  const error = user.validateSync();

  assert.equal(error, undefined);
  assert.equal(user.user_type, "customer");
  assert.equal(User.schema.options.timestamps, true);
});

test("keeps address optional", () => {
  const user = new User({
    email: "test@example.com",
    name: "Test User",
    password: "password123",
    user_type: "seller",
  });
  const error = user.validateSync();

  assert.equal(error, undefined);
});

test("hashes plain passwords with scrypt format", async () => {
  const password = "password123";
  const hashedPassword = await User.hashPassword(password);

  assert.notEqual(hashedPassword, password);
  assert.match(hashedPassword, /^scrypt\$/);
  assert.equal(User.isPasswordHash(hashedPassword), true);
  assert.equal(User.isPasswordHash(password), false);
});

test("verifies passwords against stored scrypt hashes", async () => {
  const password = "password123";
  const hashedPassword = await User.hashPassword(password);

  assert.equal(await User.verifyPassword(password, hashedPassword), true);
  assert.equal(await User.verifyPassword("wrong-password", hashedPassword), false);
  assert.equal(await User.verifyPassword(password, "plain-password"), false);
});
