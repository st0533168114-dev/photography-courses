import express from "express";
import jwtMiddleware from "../middlewares/jwt.middleware.js";
import assistantRateLimit from "../middlewares/assistantRateLimit.middleware.js";
import AssistantController from "../controllers/assistant.controller.js";

const AssistantRouter = express.Router();

// POST- כי השאלה נשלחת בגוף הבקשה, ולא נוצר מסמך
AssistantRouter.post("/", jwtMiddleware, assistantRateLimit, AssistantController.ask);

export default AssistantRouter;
