const { StatusCodes } = require("http-status-codes");
const { ApiError } = require("../utils/ApiError");

function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    if (!result.success) {
      return next(
        new ApiError(StatusCodes.BAD_REQUEST, "Validation failed", result.error.flatten())
      );
    }

    req.body = result.data.body || req.body;
    req.params = result.data.params || req.params;
    req.query = result.data.query || req.query;
    return next();
  };
}

module.exports = { validate };
