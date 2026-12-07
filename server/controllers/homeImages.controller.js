import homeImages, { HOME_IMAGE_SECTIONS } from "../models/homeImage.js";
import { isCloudinaryUrl } from "../services/media.service.js";

const HomeImagesController = {
  get: async (req, res) => {
    const { section } = req.query;
    if (section !== undefined && !HOME_IMAGE_SECTIONS.includes(section)) {
      return res.status(400).json({ message: "המקום שנבחר אינו תקין" });
    }
    try {
      const filter = section ? { section } : {};
      const imagesList = await homeImages.find(filter).sort({ order: 1, createdAt: 1 });
      res.status(200).json(imagesList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  post: async (req, res) => {
    const { imageUrl, section, photographerName } = req.body;
    if (!isCloudinaryUrl(imageUrl)) {
      return res.status(400).json({ message: "התמונה חייבת להיות מועלית דרך האתר" });
    }
    if (!HOME_IMAGE_SECTIONS.includes(section)) {
      return res.status(400).json({ message: "המקום שנבחר אינו תקין" });
    }
    try {
      // תמונה חדשה נכנסת בסוף, כדי לא לשנות את הסדר שהמנהלת קבעה
      const last = await homeImages.findOne({ section }).sort({ order: -1 });
      const newImage = new homeImages({
        imageUrl,
        section,
        photographerName,
        order: last ? last.order + 1 : 0,
      });
      await newImage.save();
      res.status(201).json(newImage);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // מחליפים תמונה במחיקה והוספה, ולכן כאן משתנים רק שם הצלמת והסדר
  put: async (req, res) => {
    const { id } = req.params;
    const { photographerName, order } = req.body;
    if (photographerName !== undefined && typeof photographerName !== "string") {
      return res.status(400).json({ message: "שם הצלמת אינו תקין" });
    }
    if (order !== undefined && !Number.isInteger(order)) {
      return res.status(400).json({ message: "הסדר אינו תקין" });
    }
    try {
      const updatedImage = await homeImages.findByIdAndUpdate(
        id,
        { photographerName, order },
        { returnDocument: "after", runValidators: true }
      );
      if (!updatedImage) {
        return res.status(404).json({ message: "התמונה לא נמצאה" });
      }
      res.status(200).json(updatedImage);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  delete: async (req, res) => {
    const { id } = req.params;
    try {
      const deletedImage = await homeImages.findByIdAndDelete(id);
      if (!deletedImage) {
        return res.status(404).json({ message: "התמונה לא נמצאה" });
      }
      res.status(200).json(deletedImage);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

export default HomeImagesController;
