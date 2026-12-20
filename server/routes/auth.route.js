import express from "express";
import { googleAuth, logOut } from "../controllers/auth.controller.js";
import validateRequest from "../middleware/validateRequest.js";
import { googleAuthValidator } from "../validators/auth.validator.js";

const authRouter = express.Router();

authRouter.post("/google-auth", googleAuthValidator, validateRequest, googleAuth);
authRouter.get("/logout", logOut);

export default authRouter;
