const mongoose = require("mongoose");

const connectMongo = async (mongoUri) => {
  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log(`MongoDB connected: ${connection.connection.host}`);

  return connection;
};

const connectDB = async (mongoUri, options = {}) => {
  if (!mongoUri) {
    throw new Error("MongoDB connection URI is not defined");
  }

  mongoose.set("strictQuery", true);

  try {
    return await connectMongo(mongoUri);
  } catch (error) {
    if (!options.fallbackUri || options.fallbackUri === mongoUri) {
      throw error;
    }

    console.warn(`MongoDB primary connection failed: ${error.message}`);
    console.warn("Retrying MongoDB connection with local fallback.");

    return connectMongo(options.fallbackUri);
  }
};

module.exports = connectDB;
