import { Router } from "express";
import { getAppUserProfile, loginWithPassword } from "../services/auth-service.js";

export const authRouter = Router();

authRouter.post("/login", async (req, res, next) => {
  try {
    const data = await loginWithPassword(req.body);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

authRouter.get("/profile", async (req, res, next) => {
  try {
    const identifier = String(req.query.identifier || req.query.email || "");
    const data = await getAppUserProfile(identifier);
    res.json(data);
  } catch (error) {
    next(error);
  }
});
