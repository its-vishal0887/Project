import { body, param } from "express-validator";

export const generateNotesValidator = [
  body("topic")
    .trim()
    .notEmpty()
    .withMessage("Topic is required.")
    .isLength({ min: 2, max: 150 })
    .withMessage("Topic must be between 2 and 150 characters."),
  body("classLevel")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("Class level must be under 80 characters."),
  body("examType")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("Exam type must be under 80 characters."),
  body("revisionMode")
    .optional()
    .isBoolean()
    .withMessage("revisionMode must be a boolean."),
  body("includeDiagram")
    .optional()
    .isBoolean()
    .withMessage("includeDiagram must be a boolean."),
  body("includeChart")
    .optional()
    .isBoolean()
    .withMessage("includeChart must be a boolean."),
];

export const noteIdParamValidator = [
  param("id").isMongoId().withMessage("Invalid note ID format."),
];

export const updateNotesValidator = [
  ...noteIdParamValidator,
  body("topic")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Topic cannot be empty.")
    .isLength({ min: 2, max: 150 })
    .withMessage("Topic must be between 2 and 150 characters."),
  body("classLevel")
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage("Class level must be under 80 characters."),
  body("examType")
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage("Exam type must be under 80 characters."),
  body("content")
    .optional()
    .isObject()
    .withMessage("Content must be a valid object."),
];
