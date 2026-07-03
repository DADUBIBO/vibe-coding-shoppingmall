const assert = require("node:assert/strict");
const http = require("node:http");
const { after, afterEach, before, test } = require("node:test");

const Order = require("../src/models/Order");
const app = require("../src/app");

const originalOrderMethods = {};

const stubOrderMethod = (methodName, implementation) => {
  if (!Object.hasOwn(originalOrderMethods, methodName)) {
    originalOrderMethods[methodName] = Order[methodName];
  }

  Order[methodName] = implementation;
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
  for (const [methodName, implementation] of Object.entries(originalOrderMethods)) {
    Order[methodName] = implementation;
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

test("GET /api/orders is registered", async () => {
  stubOrderMethod("find", () => ({
    sort: async () => [],
  }));

  const response = await fetch(`${baseUrl}/api/orders`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, []);
});
