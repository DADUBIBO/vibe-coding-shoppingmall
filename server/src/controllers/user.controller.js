const User = require("../models/User");

const sanitizeUser = (user) => {
  const userObject =
    user && typeof user.toObject === "function" ? user.toObject() : { ...user };

  delete userObject.password;
  return userObject;
};

const createUser = async (req, res, next) => {
  try {
    const userPayload = {
      ...req.body,
      password: await User.hashPassword(req.body.password),
    };
    const user = await User.create(userPayload);

    res.status(201).json(sanitizeUser(user));
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.status(200).json(users.map(sanitizeUser));
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(sanitizeUser(user));
  } catch (error) {
    return next(error);
  }
};

const updateUserById = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(sanitizeUser(user));
  } catch (error) {
    return next(error);
  }
};

const deleteUserById = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User deleted" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createUser,
  deleteUserById,
  getUserById,
  getUsers,
  updateUserById,
};
