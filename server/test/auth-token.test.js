const assert = require("node:assert/strict");
const test = require("node:test");

const { createAuthToken } = require("../src/utils/authToken");

const originalJwtSecret = process.env.JWT_SECRET;

const decodeJwtPayload = (token) => {
  const [, payload] = token.split(".");

  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
};

test("createAuthToken signs user identity into a JWT-shaped token", () => {
  process.env.JWT_SECRET = "test-jwt-secret";

  const token = createAuthToken({
    _id: "user-1",
    email: "test@example.com",
    user_type: "customer",
    password: "scrypt$salt$hash",
  });
  const payload = decodeJwtPayload(token);

  assert.match(token, /^[\w-]+\.[\w-]+\.[\w-]+$/);
  assert.equal(payload.sub, "user-1");
  assert.equal(payload.email, "test@example.com");
  assert.equal(payload.user_type, "customer");
  assert.equal(typeof payload.iat, "number");
  assert.equal(typeof payload.exp, "number");
  assert.equal(payload.exp > payload.iat, true);

  process.env.JWT_SECRET = originalJwtSecret;
});

test("createAuthToken requires JWT_SECRET", () => {
  delete process.env.JWT_SECRET;

  assert.throws(
    () =>
      createAuthToken({
        _id: "user-1",
        email: "test@example.com",
        user_type: "customer",
      }),
    /JWT_SECRET is not defined/,
  );

  process.env.JWT_SECRET = originalJwtSecret;
});
