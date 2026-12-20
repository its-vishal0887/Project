import { body } from "express-validator";

export const googleAuthValidator = [
  body("idToken")
    .isString()
    .notEmpty()
    .withMessage("Firebase ID token is required."),
];
