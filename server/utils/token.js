import jwt from "jsonwebtoken";
import env from "../config/env.js";

export const generateToken = (userId) => {
  if (!env.jwtSecret) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }
  return jwt.sign({ userId }, env.jwtSecret, {
    expiresIn: "7d",
  });
};
