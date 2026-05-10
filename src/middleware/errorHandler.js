const { StatusCodes } = require("http-status-codes");
const { env } = require("../config/env");

function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;

  res.status(statusCode).json({
    success: false,
    message: error.message || "Internal server error",
    details: error.details,
    stack: env.nodeEnv === "development" ? error.stack : undefined
  });
}

module.exports = { errorHandler };
