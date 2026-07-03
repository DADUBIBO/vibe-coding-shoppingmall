const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

const mongoose = require("mongoose");
const connectDB = require("../src/config/db");

const originalConnect = mongoose.connect;
const originalSet = mongoose.set;
const originalConsoleLog = console.log;
const originalConsoleWarn = console.warn;

afterEach(() => {
  mongoose.connect = originalConnect;
  mongoose.set = originalSet;
  console.log = originalConsoleLog;
  console.warn = originalConsoleWarn;
});

test("connectDB retries with the local fallback URI when the primary URI fails", async () => {
  const calls = [];
  const primaryUri = "mongodb+srv://atlas.example/test";
  const fallbackUri = "mongodb://127.0.0.1:27017/shopping-mall-demo";

  mongoose.set = () => {};
  console.log = () => {};
  console.warn = () => {};
  mongoose.connect = async (uri) => {
    calls.push(uri);

    if (uri === primaryUri) {
      throw new Error("primary connection failed");
    }

    return {
      connection: {
        host: "127.0.0.1",
      },
    };
  };

  const connection = await connectDB(primaryUri, { fallbackUri });

  assert.equal(connection.connection.host, "127.0.0.1");
  assert.deepEqual(calls, [primaryUri, fallbackUri]);
});
