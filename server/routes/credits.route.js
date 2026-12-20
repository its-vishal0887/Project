import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import validateRequest from "../middleware/validateRequest.js";
import { createCreditsOrder } from "../controllers/credits.controller.js";
import { createOrderValidator } from "../validators/credits.validator.js";

const creditRouter = express.Router();

creditRouter.post(
  "/order",
  isAuthenticated,
  createOrderValidator,
  validateRequest,
  createCreditsOrder,
);

export default creditRouter;
