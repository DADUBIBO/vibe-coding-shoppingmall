const path = require("node:path");
const dotenv = require("dotenv");

const LOCAL_MONGODB_URI = "mongodb://127.0.0.1:27017/shopping-mall-demo";

const loadEnv = (options = {}) => {
  return dotenv.config({
    path: options.path || path.resolve(__dirname, "../../.env"),
    override: true,
  });
};

const getMongoUri = (env = process.env) => env.MONGODB_URI || LOCAL_MONGODB_URI;

const getLocalMongoUri = () => LOCAL_MONGODB_URI;

module.exports = {
  getLocalMongoUri,
  getMongoUri,
  loadEnv,
};
