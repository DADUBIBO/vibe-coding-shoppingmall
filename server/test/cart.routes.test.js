const assert = require("node:assert/strict");
const http = require("node:http");
const { after, afterEach, before, test } = require("node:test");

const Cart = require("../src/models/Cart");
const app = require("../src/app");

const originalCartMethods = {};

const stubCartMethod = (methodName, implementation) => {
  if (!Object.hasOwn(originalCartMethods, methodName)) {
    originalCartMethods[methodName] = Cart[methodName];
  }

  Cart[methodName] = implementation;
};

let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

afterEach(() => {
  for (const [methodName, implementation] of Object.entries(originalCartMethods)) {
    Cart[methodName] = implementation;
  }
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
});

test("GET /api/carts is registered", async () => {
  stubCartMethod("find", () => ({
    sort: async () => [],
  }));

  const response = await fetch(`${baseUrl}/api/carts`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, []);
});
