import mongoose from "mongoose";
import { getCurrentPrice } from "../services/pricing.service.js";
const { ObjectId } = mongoose.Schema.Types;

// קורס בקטלוג. categoryId מקשר ל-categories, והמחיר כאן הוא מקור האמת בעת יצירת הזמנה
const CourseSchema = mongoose.Schema({
  courseName: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  courseImage: {
    type: String,
    trim: true,
    default: "https://res.cloudinary.com/tcs2p8ac/image/upload/v1792075678/0000738_-canon_600.jpg",
  },
  categoryId: {
    type: ObjectId,
    ref: "categories",
    required: true,
  },
  // קורס שאינו available נחסם לרכישה ביצירת הזמנה (orders.controller)
  // draft הוא מצב התחלתי שאיש לא מצביע עליו, ולכן המצב היחיד שממנו מותרת מחיקה קשיחה
  status: {
    type: String,
    enum: ["draft", "available", "notAvailable", "archived"],
    default: "draft",
  },
  // מבצע פעיל רק כששני השדות קיימים והתאריך לא עבר. המחיר אחרי ההנחה מחושב ב-pricing.service ולא נשמר
  discountPercent: {
    type: Number,
    min: 1,
    max: 99,
  },
  saleEndsAt: {
    type: Date,
  },
  courseDescription: {
    type: String,
     default: "",
  },
  courseContent: {
    type: [String],
    default: [],
  },
  lessons: {
    type: [
      {
        title: { type: String, required: true },
        videoUrl: { type: String, required: true },
        duration: String,
      },
    ],
    default: [],
    select: false,
  },
}, { toJSON: { virtuals: true }, id: false });

// המחיר הנוכחי נשלח ללקוח, כדי שהוא לא יחשב מחיר בעצמו
CourseSchema.virtual("currentPrice").get(function () {
  return getCurrentPrice(this);
});
export default mongoose.model("courses", CourseSchema);
