const crypto = require("node:crypto");

const DEFAULT_TOKEN_EXPIRES_IN_SECONDS = 60 * 60 * 24;

const encodeBase64Url = (value) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

const createAuthToken = (user) => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not defined");
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresInSeconds = Number(
    process.env.JWT_EXPIRES_IN_SECONDS || DEFAULT_TOKEN_EXPIRES_IN_SECONDS,
  );
  const header = {
    alg: "HS256",
    typ: "JWT",
  };
  const payload = {
    sub: user._id.toString(),
    email: user.email,
    user_type: user.user_type,
    iat: issuedAt,
    exp: issuedAt + expiresInSeconds,
  };
  const encodedHeader = encodeBase64Url(header);
  const encodedPayload = encodeBase64Url(payload);
  const signature = crypto
    .createHmac("sha256", jwtSecret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest("base64url");

  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

module.exports = {
  createAuthToken,
};
