import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

// משתמש המערכת. courseIds מקשר ל-courses ומתעדכן בעת יצירת הזמנה שהתשלום עליה הצליח (orders.controller)
const UserSchema = mongoose.Schema({
  firstName: {
    type: String,
    required: [true, "יש להזין שם פרטי"],
    trim: true,
  },
  lastName: {
    type: String,
    required: [true, "יש להזין שם משפחה"],
    trim: true,
  },
  // ייחודי כדי למנוע שני חשבונות על אותה כתובת
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "כתובת המייל אינה תקינה"],
  },
  password: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: true,
    set: (value) => (typeof value === "string" ? value.replace(/[\s-]/g, "") : value),
    match: [/^05\d{8}$/, "מספר הטלפון אינו תקין"],
  },
  // ברירת המחדל user כדי שהרשמה ציבורית לא תוכל ליצור מנהל
  role: {
    type: String,
    enum: ["admin", "user"],
    default: "user",
  },
  // הקורסים שהמשתמש רכש - מקור האמת לגישה לאזור "הקורסים שלי"
  courseIds: {
    type: [ObjectId],
    ref: "courses",
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});
export default mongoose.model("users", UserSchema);
