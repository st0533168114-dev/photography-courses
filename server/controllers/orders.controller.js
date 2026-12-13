import mongoose from "mongoose";
import orders from "../models/order.js";
import payments from "../models/payment.js";
import shoppingCarts from "../models/shoppingCart.js";
import users from "../models/user.js";
import { resolveCart } from "../services/shoppingCart.service.js";
import { createPayment, completeOrder, isCapturePaid } from "../services/payment.service.js";
import { createProviderOrder, captureProviderOrder } from "../services/paymentProvider.service.js";

const OrdersController = {
  get: async (req, res) => {
    try {
      const filter = req.query.userId ? { userId: req.query.userId } : {};

      const ordersList = await orders
        .find(filter)
        .populate("userId", "firstName lastName email")
        .populate("paymentsList")
        .sort({ orderDate: -1 })
        .limit(Number(req.query.limit) || 0);
      res.status(200).json(ordersList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getCount: async (req, res) => {
    try {
      const count = await orders.countDocuments({});
      res.status(200).json({ count });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getMonthlyRevenue: async (req, res) => {
    // לפי שעון ישראל, כדי שרכישה בלילה הראשון של החודש לא תיספר בחודש הקודם
    const date = { date: "$orderDate", timezone: "Asia/Jerusalem" };
    try {
      const monthlyTotals = await orders.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id: { year: { $year: date }, month: { $month: date } }, total: { $sum: "$totalAmount" } } },
      ]);
      res.status(200).json(monthlyTotals.map(({ _id, total }) => ({ year: _id.year, month: _id.month, total })));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getUserOrders: async (req, res) => {
    try {
      const userId = req.user.userId; // מגיע מהטוקן המפוענח ב-jwtMiddleware ולא מהלקוח

      // רק הזמנות ששולמו: כל חלון PayPal שנסגר משאיר הזמנה incomplete שלא מעניינת את המשתמש
      const userOrders = await orders.find({ userId: userId, status: "completed" }).sort({ orderDate: -1 });
      res.status(200).json(userOrders);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getById: async (req, res) => {
    const orderId = req.params.id;
    const userId = req.user.userId;
    const userRole = req.user.role;
    try {
      const order = await orders
        .findById(orderId)
        .populate("userId", "firstName lastName email")
        .populate("paymentsList");
      if (!order) {
        return res.status(404).json({ message: "הרכישה לא נמצאה" });
      }
      if (order.userId?._id.toString() !== userId && userRole !== "admin") {
        return res.status(403).json({ message: "אין הרשאה לצפות ברכישה זו" });
      }
      res.status(200).json(order);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ההזמנה נבנית בשרת מתוך עגלת הקניות של המשתמש - גוף הבקשה אינו משמש
  post: async (req, res) => {
    try {
      const userId = req.user.userId;
      const userCart = await shoppingCarts.findOne({ userId: userId });
      if (!userCart || userCart.courseList.length === 0) {
        return res.status(400).json({ message: "לא ניתן לבצע רכישה עם סל ריק" });
      }

      const resolvedCart = await resolveCart(userCart);

      const unavailableCourse = resolvedCart.courseList.find((item) => !item.isAvailable);
      if (unavailableCourse) {
        return res
          .status(400)
          .json({ message: `הקורס "${unavailableCourse.courseName}" אינו זמין לרכישה כעת` });
      }

      if (resolvedCart.courseList.length === 0) {
        return res.status(400).json({ message: "לא ניתן לבצע רכישה עם סל ריק" });
      }

      const buyer = await users.findById(userId).select("courseIds");
      const ownedCourseIds = (buyer?.courseIds || []).map((id) => id.toString());
      const alreadyOwnedCourse = resolvedCart.courseList.find((item) =>
        ownedCourseIds.includes(item.courseId.toString())
      );
      if (alreadyOwnedCourse) {
        return res
          .status(409)
          .json({ message: `הקורס "${alreadyOwnedCourse.courseName}" כבר נרכש` });
      }

      const coursesList = resolvedCart.courseList.map((item) => ({
        courseId: item.courseId,
        courseName: item.courseName,
        price: item.price,
      }));
      const totalAmount = resolvedCart.subtotal;
      if (totalAmount <= 0) {
        return res.status(400).json({ message: "אין ברכישה קורסים בתשלום" });
      }

      // נשמרת רק אחרי פתיחת העסקה, כדי שלא תישאר הזמנה בלי תשלום. ה-_id נוצר כבר ב-new
      const newOrder = new orders({
        userId: userId,
        coursesList,
        totalAmount,
      });
      const { providerOrderId } = await createProviderOrder(totalAmount, newOrder._id.toString());
      const newPayment = await createPayment({
        orderId: newOrder._id,
        paymentMethod: "PayPal",
        providerOrderId,
      });
      newOrder.paymentsList.push(newPayment._id);
      await newOrder.save();

      res.status(201).json({ order: newOrder, payments: newPayment });
    } catch (error) {
      // רק תוכן התשובה: אובייקט השגיאה של axios כולל את ה-token של PayPal
      console.error("orders.post:", error.response?.data || error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // הגבייה מחוץ לטרנזקציה, כי טרנזקציה לא יכולה לבטל חיוב שכבר בוצע
  capture: async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "מזהה רכישה לא תקין" });
    }
    try {
      const order = await orders.findById(id);
      if (!order) {
        return res.status(404).json({ message: "הרכישה לא נמצאה" });
      }
      if (order.userId.toString() !== req.user.userId) {
        return res.status(403).json({ message: "אין הרשאה לשלם על רכישה זו" });
      }
      if (order.status !== "incomplete") {
        return res.status(409).json({ message: "הרכישה כבר שולמה או בוטלה" });
      }

      const payment = await payments.findOne({ orderId: order._id, status: "pending" });
      if (!payment) {
        return res.status(409).json({ message: "אין תשלום ממתין לרכישה זו" });
      }

      const capture = await captureProviderOrder(payment.providerOrderId);
      if (capture.status === "DECLINED") {
        return res.status(400).json({ message: "התשלום נדחה, אפשר לנסות אמצעי תשלום אחר" });
      }
      if (!isCapturePaid(capture, order.totalAmount)) {
        await payments.findByIdAndUpdate(payment._id, { status: "failed" }, { runValidators: true });
        return res.status(400).json({ message: "התשלום לא אושר, והגישה לקורסים לא נפתחה" });
      }

      const result = await completeOrder(order._id, payment._id, capture.transactionId);
      if (!result) {
        return res.status(409).json({ message: "הרכישה כבר שולמה או בוטלה" });
      }

      res.status(200).json({ order: result.order, payments: result.payment, user: result.user });
    } catch (error) {
      // רק תוכן התשובה: אובייקט השגיאה של axios כולל את ה-token של PayPal
      console.error("capture:", error.response?.data || error.message);
      res.status(500).json({ error: error.message });
    }
  },
};
export default OrdersController;
