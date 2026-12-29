
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import usersRouter from "./routers/users.router.js";
import ordersRouter from "./routers/orders.router.js";
import coursesRouter from "./routers/courses.router.js";
import shoppingCartsRouter from "./routers/shoppingCart.router.js";
import paymentsRouter from "./routers/payments.router.js";
import categoriesRouter from "./routers/categories.router.js";
import faqRouter from "./routers/faq.router.js";
import mediaRouter from "./routers/media.router.js";
import contactMessagesRouter from "./routers/contactMessages.router.js";
import siteImagesRouter from "./routers/siteImages.router.js";
import recommendationsRouter from "./routers/recommendations.router.js";
import assistantRouter from "./routers/assistant.router.js";

const app = express();
const PORT = process.env.PORT || 1234;
const MONGO_URI = process.env.MONGO_URI;

// בלי exposedHeaders הדפדפן לא מאפשר לקוד בלקוח לקרוא את הכותרת עם הטוקן המחודש
app.use(cors({ exposedHeaders: ["X-Token"] }));
app.use(express.json());

// כישלון בחיבור לא מפיל את השרת - הבקשות ייכשלו בנפרד עם 500
const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to DB successfully!");
  } catch (err) {
    console.error("DB connection error:", err);
  }
};
connectDB();

app.use("/users", usersRouter);
app.use("/orders", ordersRouter);
app.use("/courses", coursesRouter);
app.use("/shoppingCarts", shoppingCartsRouter);
app.use("/payments", paymentsRouter);
app.use("/categories", categoriesRouter);
app.use("/faq", faqRouter);
app.use("/media", mediaRouter);
app.use("/contactMessages", contactMessagesRouter);
app.use("/siteImages", siteImagesRouter);
app.use("/recommendations", recommendationsRouter);
app.use("/assistant", assistantRouter);

app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}`);
});
