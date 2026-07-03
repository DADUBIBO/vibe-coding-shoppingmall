const assert = require("node:assert/strict");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { afterEach, test } = require("node:test");

const originalPortOneApiSecret = process.env.PORTONE_API_SECRET;
const originalMongoUri = process.env.MONGODB_URI;

afterEach(() => {
  if (originalPortOneApiSecret === undefined) {
    delete process.env.PORTONE_API_SECRET;
  } else {
    process.env.PORTONE_API_SECRET = originalPortOneApiSecret;
  }

  if (originalMongoUri === undefined) {
    delete process.env.MONGODB_URI;
  } else {
    process.env.MONGODB_URI = originalMongoUri;
  }
});

test("loadEnv overwrites an empty inherited PortOne API secret from the env file", () => {
  const { loadEnv } = require("../src/config/env");
  const tempDir = mkdtempSync(join(tmpdir(), "shopingmall-env-"));
  const envPath = join(tempDir, ".env");

  try {
    process.env.PORTONE_API_SECRET = "";
    writeFileSync(envPath, "PORTONE_API_SECRET=test-v2-secret\n", "utf8");

    loadEnv({ path: envPath });

    assert.equal(process.env.PORTONE_API_SECRET, "test-v2-secret");
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("getMongoUri prefers MONGODB_URI", () => {
  const { getMongoUri } = require("../src/config/env");

  const mongoUri = getMongoUri({
    MONGODB_URI: "mongodb+srv://atlas.example/test",
  });

  assert.equal(mongoUri, "mongodb+srv://atlas.example/test");
});

test("getMongoUri uses the local MongoDB address when MONGODB_URI is empty", () => {
  const { getMongoUri } = require("../src/config/env");

  const mongoUri = getMongoUri({
    MONGODB_URI: "",
  });

  assert.equal(mongoUri, "mongodb://127.0.0.1:27017/shopping-mall-demo");
});

test("getMongoUri falls back to the local MongoDB address when no env value exists", () => {
  const { getMongoUri } = require("../src/config/env");

  assert.equal(getMongoUri({}), "mongodb://127.0.0.1:27017/shopping-mall-demo");
});
