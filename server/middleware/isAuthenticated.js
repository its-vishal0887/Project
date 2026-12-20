import jwt from "jsonwebtoken";
import env from "../config/env.js";
import AppError from "../utils/AppError.js";

const isAuthenticated = (req, res, next) => {
  try {
    const { token } = req.cookies || {};
    if (!token) {
      return next(new AppError("Authentication required. Token not found.", 401));
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    if (!decoded?.userId) {
      return next(new AppError("Invalid authentication token.", 401));
    }

    req.userId = decoded.userId;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new AppError("Invalid or expired authentication token.", 401));
    }
    return next(error);
  }
};

export default isAuthenticated;
