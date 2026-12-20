import express from "express";
import isAuthenticated from "../middleware/isAuthenticated.js";
import validateRequest from "../middleware/validateRequest.js";
import { generateNotes } from "../controllers/generate.controller.js";
import {
  deleteNotes,
  getMyNotes,
  getSingleNotes,
  updateNotes,
} from "../controllers/notes.controller.js";
import {
  generateNotesValidator,
  noteIdParamValidator,
  updateNotesValidator,
} from "../validators/notes.validator.js";

const notesRouter = express.Router();

notesRouter.post(
  "/generate-notes",
  isAuthenticated,
  generateNotesValidator,
  validateRequest,
  generateNotes,
);
notesRouter.get("/getnotes", isAuthenticated, getMyNotes);
notesRouter.get(
  "/:id",
  isAuthenticated,
  noteIdParamValidator,
  validateRequest,
  getSingleNotes,
);
notesRouter.patch(
  "/:id",
  isAuthenticated,
  updateNotesValidator,
  validateRequest,
  updateNotes,
);
notesRouter.delete(
  "/:id",
  isAuthenticated,
  noteIdParamValidator,
  validateRequest,
  deleteNotes,
);

export default notesRouter;
