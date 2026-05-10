const { StatusCodes } = require("http-status-codes");
const authService = require("../services/auth.service");

async function register(req, res, next) {
  try {
    const data = await authService.registerUser(req.body);

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "User registered successfully",
      data
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const data = await authService.loginUser(req.body);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Login successful",
      data
    });
  } catch (error) {
    next(error);
  }
}

function me(req, res) {
  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      user: req.user
    }
  });
}

module.exports = { login, me, register };
