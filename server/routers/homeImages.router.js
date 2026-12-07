import express from "express";
import jwtMiddleware from "../middlewares/jwt.middleware.js";
import isAdminMiddleware from "../middlewares/isAdmin.middleware.js";
import HomeImagesController from "../controllers/homeImages.controller.js";

const HomeImagesRouter = express.Router();

HomeImagesRouter.get("/", HomeImagesController.get);
HomeImagesRouter.post("/", jwtMiddleware, isAdminMiddleware, HomeImagesController.post);
HomeImagesRouter.put("/:id", jwtMiddleware, isAdminMiddleware, HomeImagesController.put);
HomeImagesRouter.delete("/:id", jwtMiddleware, isAdminMiddleware, HomeImagesController.delete);

export default HomeImagesRouter;
