const { StatusCodes } = require("http-status-codes");
const { ApiError } = require("../utils/ApiError");

function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(StatusCodes.UNAUTHORIZED, "Authentication required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ApiError(StatusCodes.FORBIDDEN, "You do not have permission"));
    }

    return next();
  };
}

module.exports = { authorize };
