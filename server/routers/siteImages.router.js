import express from "express";
import jwtMiddleware from "../middlewares/jwt.middleware.js";
import isAdminMiddleware from "../middlewares/isAdmin.middleware.js";
import SiteImagesController from "../controllers/siteImages.controller.js";

const SiteImagesRouter = express.Router();

SiteImagesRouter.get("/", SiteImagesController.get);
SiteImagesRouter.post("/", jwtMiddleware, isAdminMiddleware, SiteImagesController.post);
SiteImagesRouter.put("/:id", jwtMiddleware, isAdminMiddleware, SiteImagesController.put);
SiteImagesRouter.delete("/:id", jwtMiddleware, isAdminMiddleware, SiteImagesController.delete);

export default SiteImagesRouter;
