import express from "express";
import CoursesController from "../controllers/courses.controller.js";
import jwtMiddleware from "../middlewares/jwt.middleware.js";
import optionalJwtMiddleware from "../middlewares/optionalJwt.middleware.js";
import isAdminMiddleware from "../middlewares/isAdmin.middleware.js"; 
const CoursesRouter = express.Router();

CoursesRouter.get("/", CoursesController.get);
CoursesRouter.get("/category/:id", CoursesController.getByCategoryId);
// פתוח גם ללא התחברות בגלל הקורסים החינמיים. הגישה נבדקת בקונטרולר
CoursesRouter.get("/:id/lessons", optionalJwtMiddleware, CoursesController.getLessons);
CoursesRouter.get("/:id", CoursesController.getById);
CoursesRouter.post("/", jwtMiddleware, isAdminMiddleware, CoursesController.post);
CoursesRouter.put("/:id/status", jwtMiddleware, isAdminMiddleware, CoursesController.changeStatus);
CoursesRouter.put("/:id", jwtMiddleware, isAdminMiddleware, CoursesController.put);
CoursesRouter.delete("/:id", jwtMiddleware, isAdminMiddleware, CoursesController.delete);

export default CoursesRouter;
