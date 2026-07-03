const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

const User = require("../src/models/User");

const {
  createUser,
  deleteUserById,
  getUserById,
  getUsers,
  updateUserById,
} = require("../src/controllers/user.controller");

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
    password: "secret-password",
    user_type: "customer",
    address: "Seoul",
    ...overrides,
  };

  return {
    toObject: () => ({ ...user }),
  };
};

afterEach(() => {
  for (const [methodName, implementation] of Object.entries(originalUserMethods)) {
    User[methodName] = implementation;
  }
});

test("createUser hashes password before storing and omits password from response", async () => {
  const req = {
    body: {
      email: "test@example.com",
      name: "Test User",
      password: "secret-password",
      user_type: "customer",
      address: "Seoul",
    },
  };
  const res = createMockResponse();
  let createPayload;

  stubUserMethod("create", async (payload) => {
    createPayload = payload;
    return createUserDocument(payload);
  });

  await createUser(req, res, assert.fail);

  assert.equal(createPayload.email, req.body.email);
  assert.equal(createPayload.name, req.body.name);
  assert.equal(createPayload.user_type, req.body.user_type);
  assert.equal(createPayload.address, req.body.address);
  assert.notEqual(createPayload.password, req.body.password);
  assert.match(createPayload.password, /^scrypt\$/);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.email, "test@example.com");
  assert.equal(res.body.password, undefined);
});

test("getUsers returns users without passwords", async () => {
  const req = {};
  const res = createMockResponse();
  let sortValue;

  stubUserMethod("find", () => ({
    sort: async (value) => {
      sortValue = value;
      return [createUserDocument(), createUserDocument({ _id: "user-2" })];
    },
  }));

  await getUsers(req, res, assert.fail);

  assert.deepEqual(sortValue, { createdAt: -1 });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.length, 2);
  assert.equal(res.body[0].password, undefined);
  assert.equal(res.body[1].password, undefined);
});

test("getUserById returns 404 when user does not exist", async () => {
  const req = { params: { id: "missing-user" } };
  const res = createMockResponse();

  stubUserMethod("findById", async () => null);

  await getUserById(req, res, assert.fail);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: "User not found" });
});

test("updateUserById allows password updates but omits password from response", async () => {
  const req = {
    params: { id: "user-1" },
    body: {
      name: "Updated User",
      password: "new-secret-password",
    },
  };
  const res = createMockResponse();
  let updateArgs;

  stubUserMethod("findByIdAndUpdate", async (...args) => {
    updateArgs = args;
    return createUserDocument({
      name: "Updated User",
      password: "new-secret-password",
    });
  });

  await updateUserById(req, res, assert.fail);

  assert.deepEqual(updateArgs, [
    "user-1",
    req.body,
    { new: true, runValidators: true },
  ]);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.name, "Updated User");
  assert.equal(res.body.password, undefined);
});

test("deleteUserById deletes a user and returns a confirmation message", async () => {
  const req = { params: { id: "user-1" } };
  const res = createMockResponse();
  let deletedId;

  stubUserMethod("findByIdAndDelete", async (id) => {
    deletedId = id;
    return createUserDocument();
  });

  await deleteUserById(req, res, assert.fail);

  assert.equal(deletedId, "user-1");
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { message: "User deleted" });
});
