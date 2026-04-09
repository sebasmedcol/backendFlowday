import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDb = async () => {
  if (!env.mongoUri) {
    throw new Error("MONGODB_URI no configurado.");
  }
  await mongoose.connect(env.mongoUri);
};
