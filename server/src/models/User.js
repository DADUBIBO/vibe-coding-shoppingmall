const crypto = require("node:crypto");
const { promisify } = require("node:util");

const mongoose = require("mongoose");

const scryptAsync = promisify(crypto.scrypt);
const PASSWORD_HASH_PREFIX = "scrypt$";
const PASSWORD_HASH_KEY_LENGTH = 64;

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    user_type: {
      type: String,
      required: true,
      enum: ["customer", "admin", "seller"],
    },
    address: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const isPasswordHash = (password) =>
  typeof password === "string" && password.startsWith(PASSWORD_HASH_PREFIX);

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(
    password,
    salt,
    PASSWORD_HASH_KEY_LENGTH,
  );

  return `${PASSWORD_HASH_PREFIX}${salt}$${derivedKey.toString("hex")}`;
};

const verifyPassword = async (password, hashedPassword) => {
  if (!isPasswordHash(hashedPassword)) {
    return false;
  }

  const [, salt, storedKey] = hashedPassword.split("$");

  if (!salt || !storedKey) {
    return false;
  }

  const derivedKey = await scryptAsync(
    password,
    salt,
    PASSWORD_HASH_KEY_LENGTH,
  );
  const storedKeyBuffer = Buffer.from(storedKey, "hex");

  if (storedKeyBuffer.length !== derivedKey.length) {
    return false;
  }

  return crypto.timingSafeEqual(storedKeyBuffer, derivedKey);
};

userSchema.statics.hashPassword = hashPassword;
userSchema.statics.isPasswordHash = isPasswordHash;
userSchema.statics.verifyPassword = verifyPassword;

userSchema.pre("save", async function hashPasswordBeforeSave() {
  if (!this.isModified("password") || isPasswordHash(this.password)) {
    return;
  }

  this.password = await hashPassword(this.password);
});

userSchema.pre("findOneAndUpdate", async function hashPasswordBeforeUpdate() {
  const update = this.getUpdate();

  if (!update) {
    return;
  }

  const password = update.password || update.$set?.password;

  if (!password || isPasswordHash(password)) {
    return;
  }

  const hashedPassword = await hashPassword(password);

  if (update.password) {
    update.password = hashedPassword;
  }

  if (update.$set?.password) {
    update.$set.password = hashedPassword;
  }

  this.setUpdate(update);
});

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
