import mongoose from "mongoose";
import env from "./env.js";
import dns from "dns"

dns.setServers(["1.1.1.1", "8.8.8.8"])

const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error("MONGO_URI is missing in environment variables");
  }
  await mongoose.connect(env.mongoUri);
};

export default connectDB;
