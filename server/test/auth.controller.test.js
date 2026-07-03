const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret";

const User = require("../src/models/User");
const { loginUser } = require("../src/controllers/auth.controller");

const originalUserMethods = {};

const stubUserMethod = (methodName, implementation) => {
  if (!Object.hasOwn(originalUserMethods, methodName)) {
    originalUserMethods[methodName] = User[methodName];
  }

  User[methodName] = implementation;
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

const createUserDocument = (overrides = {}) => {
  const user = {
    _id: "user-1",
    email: "test@example.com",
    name: "Test User",
    password: "scrypt$salt$hash",
    user_type: "customer",
    address: "Seoul",
    ...overrides,
  };

  return {
    ...user,
    toObject: () => ({ ...user }),
  };
};

const decodeJwtPayload = (token) => {
  const [, payload] = token.split(".");

  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
};

afterEach(() => {
  for (const [methodName, implementation] of Object.entries(originalUserMethods)) {
    User[methodName] = implementation;
  }
});

test("loginUser returns user data without password when credentials are valid", async () => {
  const req = {
    body: {
      email: "TEST@example.com ",
      password: "secret-password",
    },
  };
  const res = createMockResponse();
  let queriedEmail;

  stubUserMethod("findOne", (query) => {
    queriedEmail = query.email;

    return {
      select: async (fields) => {
        assert.equal(fields, "+password");
        return createUserDocument();
      },
    };
  });
  stubUserMethod("verifyPassword", async (password, hashedPassword) => {
    assert.equal(password, req.body.password);
    assert.equal(hashedPassword, "scrypt$salt$hash");
    return true;
  });

  await loginUser(req, res, assert.fail);

  assert.equal(queriedEmail, "test@example.com");
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.message, "Login successful");
  assert.match(res.body.token, /^[\w-]+\.[\w-]+\.[\w-]+$/);
  const payload = decodeJwtPayload(res.body.token);
  assert.equal(payload.sub, "user-1");
  assert.equal(payload.email, "test@example.com");
  assert.equal(payload.user_type, "customer");
  assert.equal(typeof payload.iat, "number");
  assert.equal(typeof payload.exp, "number");
  assert.equal(payload.exp > payload.iat, true);
  assert.equal(res.body.user.email, "test@example.com");
  assert.equal(res.body.user.password, undefined);
});

test("loginUser rejects missing email or password", async () => {
  const req = {
    body: {
      email: "",
      password: "",
    },
  };
  const res = createMockResponse();

  await loginUser(req, res, assert.fail);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
    message: "Email and password are required",
  });
});

test("loginUser rejects unknown email", async () => {
  const req = {
    body: {
      email: "missing@example.com",
      password: "secret-password",
    },
  };
  const res = createMockResponse();

  stubUserMethod("findOne", () => ({
    select: async () => null,
  }));

  await loginUser(req, res, assert.fail);

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, {
    message: "Invalid email or password",
  });
});

test("loginUser rejects incorrect password", async () => {
  const req = {
    body: {
      email: "test@example.com",
      password: "wrong-password",
    },
  };
  const res = createMockResponse();

  stubUserMethod("findOne", () => ({
    select: async () => createUserDocument(),
  }));
  stubUserMethod("verifyPassword", async () => false);

  await loginUser(req, res, assert.fail);

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, {
    message: "Invalid email or password",
  });
});
