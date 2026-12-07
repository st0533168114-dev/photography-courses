import mongoose from "mongoose";
import users from "../models/user.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { syncPendingPayments } from "../services/payment.service.js";
const secretKey = process.env.JWT_SECRET;
// כשהמשתמש לא קיים משווים מול hash מדומה, כדי שזמן התגובה יהיה זהה לזה של סיסמה שגויה
// ותוקף לא יוכל להסיק מכך אילו כתובות מייל קיימות
const DUMMY_HASH = "$2b$10$cvyu/pR27Zu4Y0L1H4Dp/u8KNKlHjvgKH9uJVk6vh9zQqMA6NEEkG";

const SALT_ROUNDS = 10;
const SELF_EDITABLE = ["firstName", "lastName", "email", "phoneNumber", "password"];
const MIN_PASSWORD_LENGTH = 8;
const PASSWORD_ERROR = "הסיסמה חייבת להכיל לפחות 8 תווים";
const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);
const isValidPassword = (password) => typeof password === "string" && password.length >= MIN_PASSWORD_LENGTH;
const getValidationMessage = (error) => Object.values(error.errors)[0].message;

const UsersController = {
  get: async (req, res) => {
    try {
      const usersList = await users.find({}).select("-password");
      res.status(200).json(usersList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getCount: async (req, res) => {
    try {
      const count = await users.countDocuments({});
      res.status(200).json({ count });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getById: async (req, res) => {
    const id = req.params.id;
    try {
      const user = await users.findById(id).select("-password");
      if (!user) {
        return res.status(404).json({ message: "המשתמש לא נמצא" });
      }
      res.status(200).json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getProfile: async (req, res) => {
    try {
      // לפני שליפת המשתמש, כי השלמת הזמנה מוסיפה לו קורסים
      await syncPendingPayments(req.user.userId);

      const user = await users.findById(req.user.userId).select("-password");

      if (!user) {
        return res.status(404).json({ message: "המשתמש לא נמצא" });
      }

      res.status(200).json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  post: async (req, res) => {
    const { firstName, lastName, email, password, phoneNumber } = req.body;

    if (!firstName || !lastName || !email || !password || !phoneNumber) {
      return res.status(400).json({ message: "יש למלא את כל שדות החובה" });
    }
    // האורך נבדק לפני ההצפנה, כי על ה-hash כבר אי אפשר לבדוק אותו
    if (!isValidPassword(password)) {
      return res.status(400).json({ message: PASSWORD_ERROR });
    }

    try {
      const existingUser = await users.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "האימייל כבר קיים במערכת" });
      }

      const newUser = new users({
        firstName,
        lastName,
        email,
        password: await hashPassword(password),
        phoneNumber,
      });
      await newUser.save();
      const token = jwt.sign(
        {
          userId: newUser._id,
          role: newUser.role,
        },
        secretKey,
        { expiresIn: "2h" }
      );

      res.status(201).json({
        token,
        user: {
          _id: newUser._id,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          email: newUser.email,
          phoneNumber: newUser.phoneNumber,
          courseIds: newUser.courseIds,
          role: newUser.role,
          status: newUser.status,
        },
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({ message: "האימייל כבר קיים במערכת" });
      }
      if (error.name === "ValidationError") {
        return res.status(400).json({ message: getValidationMessage(error) });
      }
      res.status(500).json({ error: error.message });
    }
  },

  put: async (req, res) => {
    const { id } = req.params;
    const user =
      req.user.role === "admin"
        ? req.body
        : Object.fromEntries(Object.entries(req.body).filter(([key]) => SELF_EDITABLE.includes(key)));
    try {
      if (req.user.userId !== id && req.user.role !== "admin") {
        return res.status(403).json({ message: "אין הרשאה לבצע פעולה זו" });
      }
      if (user.password !== undefined) {
        if (!isValidPassword(user.password)) {
          return res.status(400).json({ message: PASSWORD_ERROR });
        }
        user.password = await hashPassword(user.password);
      }
      const updatedUser = await users
        .findByIdAndUpdate(id, user, {
          returnDocument: "after",
          runValidators: true,
        })
        .select("-password");

      if (!updatedUser) {
        return res.status(404).json({ message: "המשתמש לא נמצא" });
      }

      res.status(200).json(updatedUser);
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({ message: "האימייל כבר קיים במערכת" });
      }
      if (error.name === "ValidationError") {
        return res.status(400).json({ message: getValidationMessage(error) });
      }
      res.status(500).json({ error: error.message });
    }
  },
  login: async (req, res) => {
    const { email, password } = req.body ?? {};

    // בדיקת סוג ולא רק קיום: אובייקט כמו { "$ne": null } היה עובר לשאילתה של Mongo כאופרטור
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res.status(400).json({ message: "יש להזין מייל וסיסמה" });
    }

    try {
      const user = await users.findOne({ email: email.trim().toLowerCase() });
      const isValidPassword = user
        ? await bcrypt.compare(password, user.password)
        : await bcrypt.compare(password, DUMMY_HASH);

      if (!user || !isValidPassword) {
        return res.status(401).json({ message: "מייל או סיסמה שגויים" });
      }
      if (user.status === "inactive") {
        return res.status(403).json({ message: "החשבון אינו פעיל. יש לפנות למנהל המערכת" });
      }
      const token = jwt.sign(
        {
          userId: user._id,
          role: user.role,
        },
        secretKey,
        { expiresIn: "2h" }
      );
      res.json({
        token,
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          courseIds: user.courseIds,
          role: user.role,
          status: user.status,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};
export default UsersController;
