import mongoose from "mongoose";
import courses from "../models/course.js";
import { isCloudinaryUrl } from "../services/media.service.js";
import { toEmbedUrl } from "../services/video.service.js";

const allowedTransitions = {
  publish: { from: ["draft", "notAvailable", "archived"], to: "available" },
  markUnavailable: { from: ["available"], to: "notAvailable" },
  archive: { from: ["available", "notAvailable"], to: "archived" },
};

const hasNonCloudinaryImage = ({ courseImage, images }) =>
  (courseImage !== undefined && !isCloudinaryUrl(courseImage)) ||
  (images !== undefined && (!Array.isArray(images) || !images.every(isCloudinaryUrl)));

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

const CoursesController = {
  get: async (req, res) => {
    try {
      const coursesList = await courses.find({});
      res.status(200).json(coursesList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getById: async (req, res) => {
    const id = req.params.id;
    try {
      const course = await courses.findById(id);
      if (!course) {
        return res.status(404).json({ message: "הקורס לא נמצא" });
      }
      res.status(200).json(course);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  post: async (req, res) => {
    const {
      courseName,
      price,
      youtubeLink,
      courseImage,
      categoryId,
      courseDescription,
      courseContent,
      images,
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
        youtubeLink,
        courseImage,
        categoryId,
        courseDescription,
        courseContent,
        images,
        lessons,
      });
      await newCourse.save();
      res.status(201).json(newCourse);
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
  getByCategoryId: async (req, res) => {
    const id = req.params.id;
    try {
      const coursesList = await courses.find({ categoryId: id });
      res.status(200).json(coursesList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};
export default CoursesController;
