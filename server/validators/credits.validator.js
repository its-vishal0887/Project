import { body } from "express-validator";

export const createOrderValidator = [
  body("amount")
    .notEmpty()
    .withMessage("Amount is required.")
    .isIn([100, 200, 500])
    .withMessage("Invalid credit plan. Choose 100, 200, or 500."),
];
