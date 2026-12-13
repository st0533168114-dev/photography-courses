import mongoose from "mongoose";
import courses from "../models/course.js";
import users from "../models/user.js";
import { isCloudinaryUrl } from "../services/media.service.js";
import { isYoutubeEmbed, toEmbedUrl } from "../services/video.service.js";

const allowedTransitions = {
  publish: { from: ["draft", "notAvailable", "archived"], to: "available" },
  markUnavailable: { from: ["available"], to: "notAvailable" },
  archive: { from: ["available", "notAvailable"], to: "archived" },
};

const hasNonCloudinaryImage = ({ courseImage }) => courseImage !== undefined && !isCloudinaryUrl(courseImage);

const getLessonsError = (lessons) => {
  if (lessons === undefined) {
    return null;
  }
  if (!Array.isArray(lessons)) {
    return "רשימת השיעורים אינה תקינה";
  }
  for (const [index, lesson] of lessons.entries()) {
    if (typeof lesson?.title !== "string" || !lesson.title.trim()) {
      return `שיעור ${index + 1}: חסר שם לשיעור`;
    }
    if (!toEmbedUrl(lesson.videoUrl)) {
      return `שיעור ${index + 1}: הקישור לסרטון אינו נתמך`;
    }
  }
  return null;
};

const isValidCourseIds = (courseIds) =>
  Array.isArray(courseIds) &&
  courseIds.length > 0 &&
  courseIds.every((id) => mongoose.Types.ObjectId.isValid(id));

// בדיקה מראש, כדי שקורס חסר לא יגרום לשינוי חלקי
const allCoursesExist = async (courseIds) => {
  const existingCount = await courses.countDocuments({ _id: { $in: courseIds } });
  return existingCount === new Set(courseIds).size;
};

// התפקיד נקרא מהמסד כי ה-token לא מתעדכן כשהתפקיד או הסטטוס משתנים
const isAdminRequest = async (req) => {
  if (!req.user) {
    return false;
  }
  const user = await users.findById(req.user.userId).select("status role");
  return user?.status === "active" && user.role === "admin";
};

// טיוטה מעולם לא נמכרה, ולכן רק היא מוסתרת. קורס בארכיון נשאר גלוי כי מי שקנה אותו עדיין צופה בו
const visibleToPublic = { status: { $ne: "draft" } };

const CoursesController = {
  get: async (req, res) => {
    try {
      const filter = (await isAdminRequest(req)) ? {} : visibleToPublic;
      const coursesList = await courses.find(filter);
      res.status(200).json(coursesList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getCount: async (req, res) => {
    try {
      const count = await courses.countDocuments({ status: "available" });
      res.status(200).json({ count });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getById: async (req, res) => {
    const id = req.params.id;
    try {
      const filter = (await isAdminRequest(req)) ? {} : visibleToPublic;
      const course = await courses.findOne({ _id: id, ...filter });
      if (!course) {
        return res.status(404).json({ message: "הקורס לא נמצא" });
      }
      res.status(200).json(course);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getLessons: async (req, res) => {
    const { id } = req.params;
    res.set("Cache-Control", "private, no-store");
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "מזהה הקורס אינו תקין" });
    }
    try {
      const course = await courses.findById(id).select("+lessons");
      if (!course) {
        return res.status(404).json({ message: "הקורס לא נמצא" });
      }

      // ההרשאות נקראות מהמסד כי ה-token לא מתעדכן כשהתפקיד או הסטטוס משתנים
      const user = req.user
        ? await users.findById(req.user.userId).select("status role courseIds")
        : null;
      const isActive = user?.status === "active";
      const isAdmin = isActive && user.role === "admin";

      const lessons = course.lessons.map(({ _id, title, duration, videoUrl }) => ({
        _id,
        title,
        duration,
        embedUrl: toEmbedUrl(videoUrl),
        ...(isAdmin && { videoUrl }),
      }));

      // בדיקת המחיר לבדה הייתה חושפת סרטוני Vimeo אם המחיר שונה ל-0 בטעות
      const isOpen =
        course.price === 0 &&
        course.status === "available" &&
        lessons.every((lesson) => isYoutubeEmbed(lesson.embedUrl));

      if (!isOpen) {
        if (!user) {
          return res.status(401).json({ message: "יש להתחבר כדי לצפות בקורס" });
        }
        if (!isActive) {
          return res.status(403).json({ message: "החשבון אינו פעיל. יש לפנות למנהל המערכת" });
        }
        const isOwned = user.courseIds.some((courseId) => courseId.equals(course._id));
        if (!isAdmin && !isOwned) {
          return res.status(403).json({
            message: "אין לך גישה לקורס הזה",
            canPurchase: course.price > 0 && course.status === "available",
          });
        }
      }

      res.status(200).json({
        _id: course._id,
        courseName: course.courseName,
        courseImage: course.courseImage,
        lessons,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  post: async (req, res) => {
    const {
      courseName,
      price,
      courseImage,
      categoryId,
      courseDescription,
      courseContent,
      lessons,
    } = req.body;
    if (hasNonCloudinaryImage(req.body)) {
      return res.status(400).json({ message: "יש להעלות את תמונת הקורס דרך הטופס" });
    }
    const lessonsError = getLessonsError(lessons);
    if (lessonsError) {
      return res.status(400).json({ message: lessonsError });
    }
    try {
      const newCourse = new courses({
        courseName,
        price,
        courseImage,
        categoryId,
        courseDescription,
        courseContent,
        lessons,
      });
      await newCourse.save();
      const savedCourse = await courses.findById(newCourse._id);
      res.status(201).json(savedCourse);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  put: async (req, res) => {
    const { id } = req.params;
    const course = req.body;
    if (course.status !== undefined) {
      return res.status(400).json({ message: "שינוי סטטוס נעשה בנתיב PUT /courses/:id/status" });
    }
    if (course.discountPercent !== undefined || course.saleEndsAt !== undefined) {
      return res.status(400).json({ message: "מבצע מוגדר בנתיב PUT /courses/sale" });
    }
    if (hasNonCloudinaryImage(course)) {
      return res.status(400).json({ message: "יש להעלות את תמונת הקורס דרך הטופס" });
    }
    const lessonsError = getLessonsError(course.lessons);
    if (lessonsError) {
      return res.status(400).json({ message: lessonsError });
    }
    try {
      const updatedCourse = await courses.findByIdAndUpdate(id, course, {
        returnDocument: "after",
        runValidators: true,
      });

      if (!updatedCourse) {
        return res.status(404).json({ message: "הקורס לא נמצא" });
      }

      res.status(200).json(updatedCourse);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  changeStatus: async (req, res) => {
    const { id } = req.params;
    const { action } = req.body;

    const transition = allowedTransitions[action];
    if (!transition) {
      return res.status(400).json({ message: "פעולה לא מוכרת" });
    }

    try {
      const course = await courses.findById(id);
      if (!course) {
        return res.status(404).json({ message: "הקורס לא נמצא" });
      }
      if (!transition.from.includes(course.status)) {
        return res.status(409).json({ message: "הפעולה אינה חוקית מהסטטוס הנוכחי של הקורס" });
      }

      course.status = transition.to;
      await course.save();
      res.status(200).json(course);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  setSale: async (req, res) => {
    const { courseIds, discountPercent, saleEndsAt } = req.body;
    if (!isValidCourseIds(courseIds)) {
      return res.status(400).json({ message: "רשימת הקורסים חסרה או אינה תקינה" });
    }
    if (!Number.isInteger(discountPercent) || discountPercent < 1 || discountPercent > 99) {
      return res.status(400).json({ message: "אחוז ההנחה חייב להיות מספר שלם בין 1 ל-99" });
    }
    const endDate = new Date(saleEndsAt);
    if (Number.isNaN(endDate.getTime()) || endDate <= new Date()) {
      return res.status(400).json({ message: "תאריך סיום המבצע חייב להיות בעתיד" });
    }
    try {
      if (!(await allCoursesExist(courseIds))) {
        return res.status(404).json({ message: "אחד הקורסים לא נמצא" });
      }
      await courses.updateMany(
        { _id: { $in: courseIds } },
        { discountPercent, saleEndsAt: endDate },
        { runValidators: true }
      );
      // updateMany לא מחזיר מסמכים, והלקוח צריך אותם כדי לעדכן את הרשימה
      const updatedCourses = await courses.find({ _id: { $in: courseIds } });
      res.status(200).json(updatedCourses);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  removeSale: async (req, res) => {
    const { courseIds } = req.body;
    if (!isValidCourseIds(courseIds)) {
      return res.status(400).json({ message: "רשימת הקורסים חסרה או אינה תקינה" });
    }
    try {
      if (!(await allCoursesExist(courseIds))) {
        return res.status(404).json({ message: "אחד הקורסים לא נמצא" });
      }
      await courses.updateMany(
        { _id: { $in: courseIds } },
        { $unset: { discountPercent: "", saleEndsAt: "" } }
      );
      const updatedCourses = await courses.find({ _id: { $in: courseIds } });
      res.status(200).json(updatedCourses);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  delete: async (req, res) => {
    const id = req.params.id;
    try {
      const course = await courses.findById(id);
      if (!course) {
        return res.status(404).json({ message: "הקורס לא נמצא" });
      }
      if (course.status !== "draft") {
        return res
          .status(409)
          .json({ message: "ניתן למחוק רק קורס בטיוטה. קורס שפורסם אפשר להעביר לארכיון" });
      }

      await courses.findByIdAndDelete(id);
      res.status(200).json(course);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};
export default CoursesController;
