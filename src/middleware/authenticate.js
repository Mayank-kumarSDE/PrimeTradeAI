const jwt = require("jsonwebtoken");
const { StatusCodes } = require("http-status-codes");
const { env } = require("../config/env");
const userRepository = require("../repositories/user.repository");
const { ApiError } = require("../utils/ApiError");

async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Bearer token is required");
    }

    const token = authHeader.split(" ")[1];
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await userRepository.findUserById(payload.sub, "-passwordHash");

    if (!user || !user.isActive) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid or inactive user");
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new ApiError(StatusCodes.UNAUTHORIZED, "Invalid or expired token"));
    }

    return next(error);
  }
}

module.exports = { authenticate };
