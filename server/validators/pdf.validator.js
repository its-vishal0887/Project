import { body } from "express-validator";

export const pdfDownloadValidator = [
  body("result")
    .notEmpty()
    .withMessage("Note result is required.")
    .isObject()
    .withMessage("Note result must be an object."),
];
