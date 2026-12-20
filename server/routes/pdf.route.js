import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import validateRequest from "../middleware/validateRequest.js";
import { pdfDownload } from "../controllers/pdf.controller.js";
import { pdfDownloadValidator } from "../validators/pdf.validator.js";

const pdfRouter = express.Router();

pdfRouter.post(
  "/generate-pdf",
  isAuthenticated,
  pdfDownloadValidator,
  validateRequest,
  pdfDownload,
);

export default pdfRouter;
