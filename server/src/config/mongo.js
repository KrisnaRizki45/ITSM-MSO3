import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";

let isConnected = false;

export function isMongoConnected() {
  return isConnected;
}

export async function connectMongo() {
  if (!env.mongodbUri || isConnected) return;
  try {
    await mongoose.connect(env.mongodbUri, {
      dbName: env.mongodbDbName,
      serverSelectionTimeoutMS: 8000,
    });

    isConnected = true;
    logger.info({ dbName: env.mongodbDbName }, "MongoDB connected");
  } catch (error) {
    isConnected = false;
    logger.error({ err: error }, "MongoDB connection failed, API will continue without bot storage");
    return false;
  }

  return true;
}
