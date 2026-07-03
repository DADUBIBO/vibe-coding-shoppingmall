const mongoose = require("mongoose");

const connectDB = require("../config/db");
const { getLocalMongoUri, getMongoUri, loadEnv } = require("../config/env");
const User = require("../models/User");

loadEnv();

const hashPlainUserPasswords = async () => {
  await connectDB(getMongoUri(), { fallbackUri: getLocalMongoUri() });

  const users = await User.find().select("+password");
  let updatedCount = 0;

  for (const user of users) {
    if (!user.password || User.isPasswordHash(user.password)) {
      continue;
    }

    const hashedPassword = await User.hashPassword(user.password);

    await User.updateOne(
      { _id: user._id },
      { $set: { password: hashedPassword } },
    );

    updatedCount += 1;
  }

  console.log(`Hashed ${updatedCount} plain user password(s).`);
};

hashPlainUserPasswords()
  .catch((error) => {
    console.error("Failed to hash plain user passwords:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
