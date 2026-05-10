const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { StatusCodes } = require("http-status-codes");
const { env } = require("../config/env");
const { ApiError } = require("../utils/ApiError");
const userRepository = require("../repositories/user.repository");

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

async function registerUser(payload) {
  const existingUser = await userRepository.findUserByEmail(payload.email);

  if (existingUser) {
    throw new ApiError(StatusCodes.CONFLICT, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const user = await userRepository.createUser({
    name: payload.name,
    email: payload.email,
    passwordHash,
    role: payload.role || "user"
  });

  return {
    user: user.toSafeObject(),
    token: signToken(user)
  };
}

async function loginUser(payload) {
  const user = await userRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(StatusCodes.FORBIDDEN, "User account is inactive");
  }

  return {
    user: user.toSafeObject(),
    token: signToken(user)
  };
}

module.exports = { loginUser, registerUser };
