const express = require("express");

const {
  createOrder,
  deleteOrderById,
  getOrderById,
  getOrders,
  updateOrderById,
} = require("../controllers/order.controller");

const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.patch("/:id", updateOrderById);
router.delete("/:id", deleteOrderById);

module.exports = router;
