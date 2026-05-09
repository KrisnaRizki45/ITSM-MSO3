import { Router } from "express";
import { createTicket, getGroups, getOverview, getTickets } from "../services/ticket-service.js";

export const ticketsRouter = Router();

ticketsRouter.get("/overview", async (_req, res, next) => {
  try {
    const data = await getOverview();
    res.json(data);
  } catch (error) {
    next(error);
  }
});

ticketsRouter.get("/tickets", async (_req, res, next) => {
  try {
    const data = await getTickets();
    res.json(data);
  } catch (error) {
    next(error);
  }
});

ticketsRouter.get("/groups", async (_req, res, next) => {
  try {
    const data = await getGroups();
    res.json(data);
  } catch (error) {
    next(error);
  }
});

ticketsRouter.post("/tickets", async (req, res, next) => {
  try {
    const data = await createTicket(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});
