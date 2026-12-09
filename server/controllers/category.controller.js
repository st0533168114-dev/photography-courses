import mongoose from "mongoose";
import categories from "../models/category.js";
import courses from "../models/course.js";
import { isCloudinaryUrl } from "../services/media.service.js";

const hasNonCloudinaryImage = ({ categoryImage }) =>
  categoryImage !== undefined && !isCloudinaryUrl(categoryImage);

const CategoriesController = {
  get: async (req, res) => {
    try {
      const categoriesList = await categories.find({}).lean();
      const counts = await courses.aggregate([
        { $match: { status: "available" } },
        { $group: { _id: "$categoryId", count: { $sum: 1 } } },
      ]);
      const categoriesWithCount = categoriesList.map((category) => ({
        ...category,
        coursesCount: counts.find((item) => item._id?.equals(category._id))?.count || 0,
      }));
      res.status(200).json(categoriesWithCount);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  getById: async (req, res) => {
    const id = req.params.id;
    try {
      const category = await categories.findById(id);
      if (!category) {
        return res.status(404).json({ message: "הקטגוריה לא נמצאה" });
      }
      const coursesCount = await courses.countDocuments({ categoryId: id, status: "available" });
      res.status(200).json({ ...category.toObject(), coursesCount });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  post: async (req, res) => {
    const { categoryName, categoryImage } = req.body;
    if (hasNonCloudinaryImage(req.body)) {
      return res.status(400).json({ message: "יש להעלות את תמונת הקטגוריה דרך הטופס" });
    }
    try {
      const newCategory = new categories({
        categoryName,
        categoryImage,
      });
      await newCategory.save();
      res.status(201).json({ ...newCategory.toObject(), coursesCount: 0 });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  put: async (req, res) => {
    const { id } = req.params;
    const { categoryName, categoryImage } = req.body;
    if (hasNonCloudinaryImage(req.body)) {
      return res.status(400).json({ message: "יש להעלות את תמונת הקטגוריה דרך הטופס" });
    }
    try {
      const updatedCategory = await categories.findByIdAndUpdate(id, { categoryName, categoryImage }, {
        returnDocument: "after",
        runValidators: true, // Mongoose לא מריץ ולידציה בעדכון אלא אם מבקשים במפורש
      });

      if (!updatedCategory) {
        return res.status(404).json({ message: "הקטגוריה לא נמצאה" });
      }

      const coursesCount = await courses.countDocuments({ categoryId: id, status: "available" });
      res.status(200).json({ ...updatedCategory.toObject(), coursesCount });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  delete: async (req, res) => {
    const id = req.params.id;
    try {
      // חסימת המחיקה כדי לא להשאיר קורסים שמצביעים על קטגוריה שאינה קיימת
      const coursesCount = await courses.countDocuments({ categoryId: id });
      if (coursesCount > 0) {
        return res.status(409).json({
          message: `לא ניתן למחוק קטגוריה שיש בה ${coursesCount === 1 ? "קורס אחד" : `${coursesCount} קורסים`}`,
        });
      }

      const deletedCategory = await categories.findByIdAndDelete(id);
      if (!deletedCategory) {
        return res.status(404).json({ message: "הקטגוריה לא נמצאה" });
      }
      res.status(200).json(deletedCategory);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};
export default CategoriesController;
