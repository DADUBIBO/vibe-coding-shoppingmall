const cors = require("cors");
const express = require("express");

const authRoutes = require("./routes/auth.routes");
const cartRoutes = require("./routes/cart.routes");
const healthRoutes = require("./routes/health.routes");
const orderRoutes = require("./routes/orders.routes");
const productRoutes = require("./routes/products.routes");
const userRoutes = require("./routes/users.routes");
const { errorHandler, notFoundHandler } = require("./middleware/error.middleware");

const app = express();

const corsOptions = {
  origin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim())
    : true,
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
