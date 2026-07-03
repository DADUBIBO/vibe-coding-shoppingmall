const express = require("express");

const {
  createCart,
  deleteCartById,
  getCartById,
  getCarts,
  updateCartById,
} = require("../controllers/cart.controller");

const router = express.Router();

router.post("/", createCart);
router.get("/", getCarts);
router.get("/:id", getCartById);
router.patch("/:id", updateCartById);
router.delete("/:id", deleteCartById);

module.exports = router;
