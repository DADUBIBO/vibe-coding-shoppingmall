const Cart = require("../models/Cart");

const createCart = async (req, res, next) => {
  try {
    const cart = await Cart.create(req.body);

    return res.status(201).json(cart);
  } catch (error) {
    return next(error);
  }
};

const getCarts = async (req, res, next) => {
  try {
    const carts = await Cart.find().sort({ createdAt: -1 });

    return res.status(200).json(carts);
  } catch (error) {
    return next(error);
  }
};

const getCartById = async (req, res, next) => {
  try {
    const cart = await Cart.findById(req.params.id);

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    return res.status(200).json(cart);
  } catch (error) {
    return next(error);
  }
};

const updateCartById = async (req, res, next) => {
  try {
    const cart = await Cart.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    return res.status(200).json(cart);
  } catch (error) {
    return next(error);
  }
};

const deleteCartById = async (req, res, next) => {
  try {
    const cart = await Cart.findByIdAndDelete(req.params.id);

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    return res.status(200).json({ message: "Cart deleted" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createCart,
  deleteCartById,
  getCartById,
  getCarts,
  updateCartById,
};
