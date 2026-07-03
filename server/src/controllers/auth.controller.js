const User = require("../models/User");
const { createAuthToken } = require("../utils/authToken");

const INVALID_LOGIN_MESSAGE = "Invalid email or password";

const sanitizeUser = (user) => {
  const userObject =
    user && typeof user.toObject === "function" ? user.toObject() : { ...user };

  delete userObject.password;
  return userObject;
};

const loginUser = async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: INVALID_LOGIN_MESSAGE,
      });
    }

    const isPasswordValid = await User.verifyPassword(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: INVALID_LOGIN_MESSAGE,
      });
    }

    return res.status(200).json({
      message: "Login successful",
      token: createAuthToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  loginUser,
};
