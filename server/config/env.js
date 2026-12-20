import dotenv from "dotenv";

dotenv.config();

const env = {
  port: process.env.PORT || 8080,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  firebaseApiKey: process.env.FIREBASE_API_KEY || "",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
};

export default env;
