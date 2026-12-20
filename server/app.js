import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import env from "./config/env.js";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import notesRouter from "./routes/generate.route.js";
import pdfRouter from "./routes/pdf.route.js";
import creditRouter from "./routes/credits.route.js";
import { stripeWebhook } from "./controllers/credits.controller.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

// Stripe webhook requires raw body for signature verification
app.post(
  "/api/v1/credit/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook,
);

const allowedOrigins = new Set(
  [
    ...env.clientUrl.split(",").map((origin) => origin.trim()),
    ...(env.nodeEnv === "development"
      ? [
          "http://localhost:5173",
          "http://localhost:5174",
          "http://127.0.0.1:5173",
          "http://127.0.0.1:5174",
        ]
      : []),
  ].filter(Boolean),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (_, res) => {
  return res.status(200).json({
    success: true,
    message: "Notely AI Backend Running 🚀",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/notes", notesRouter);
app.use("/api/v1/pdf", pdfRouter);
app.use("/api/v1/credit", creditRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
