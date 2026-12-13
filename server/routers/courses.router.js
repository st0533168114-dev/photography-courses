import express from "express";
import CoursesController from "../controllers/courses.controller.js";
import jwtMiddleware from "../middlewares/jwt.middleware.js";
import optionalJwtMiddleware from "../middlewares/optionalJwt.middleware.js";
import isAdminMiddleware from "../middlewares/isAdmin.middleware.js"; 
const CoursesRouter = express.Router();

// פתוח לכולם, אבל מנהלת מחוברת מקבלת גם טיוטות
CoursesRouter.get("/", optionalJwtMiddleware, CoursesController.get);
// פתוח לכולם, כי המספר מוצג בדף הבית
CoursesRouter.get("/count", CoursesController.getCount);
// פתוח גם ללא התחברות בגלל הקורסים החינמיים. הגישה נבדקת בקונטרולר
CoursesRouter.get("/:id/lessons", optionalJwtMiddleware, CoursesController.getLessons);
CoursesRouter.get("/:id", optionalJwtMiddleware, CoursesController.getById);
CoursesRouter.post("/", jwtMiddleware, isAdminMiddleware, CoursesController.post);
CoursesRouter.put("/:id/status", jwtMiddleware, isAdminMiddleware, CoursesController.changeStatus);
// מקבל רשימת קורסים בגוף הבקשה ולכן אין בנתיב id. חייב לבוא לפני /:id
CoursesRouter.put("/sale", jwtMiddleware, isAdminMiddleware, CoursesController.setSale);
// PUT ולא DELETE, כי לבקשת DELETE אין גוף מקובל, והרשימה נשלחת בגוף
CoursesRouter.put("/sale/cancel", jwtMiddleware, isAdminMiddleware, CoursesController.removeSale);
CoursesRouter.put("/:id",jwtMiddleware, isAdminMiddleware, CoursesController.put);
CoursesRouter.delete("/:id", jwtMiddleware, isAdminMiddleware, CoursesController.delete);

export default CoursesRouter;
