import express from "express";
import jwtMiddleware from "../middlewares/jwt.middleware.js";
import isAdminMiddleware from "../middlewares/isAdmin.middleware.js";
import RecommendationsController from "../controllers/recommendations.controller.js";

const RecommendationsRouter = express.Router();

RecommendationsRouter.get("/", RecommendationsController.get);
RecommendationsRouter.get("/:id", RecommendationsController.getById);
RecommendationsRouter.post("/", jwtMiddleware, isAdminMiddleware, RecommendationsController.post);
RecommendationsRouter.put("/:id", jwtMiddleware, isAdminMiddleware, RecommendationsController.put);
RecommendationsRouter.delete("/:id", jwtMiddleware, isAdminMiddleware, RecommendationsController.delete);

export default RecommendationsRouter;
