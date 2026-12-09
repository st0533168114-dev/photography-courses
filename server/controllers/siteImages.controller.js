import siteImages, { SITE_IMAGE_SECTIONS } from "../models/siteImage.js";
import { isCloudinaryUrl } from "../services/media.service.js";

const SiteImagesController = {
  get: async (req, res) => {
    try {
      // תמונות שנשמרו יחד מקבלות אותו createdAt, ו-_id שומר ביניהן את סדר ההוספה
      const imagesList = await siteImages.find({}).sort({ createdAt: 1, _id: 1 });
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
    if (!SITE_IMAGE_SECTIONS.includes(section)) {
      return res.status(400).json({ message: "המקום שנבחר אינו תקין" });
    }
    try {
      const newImage = new siteImages({ imageUrl, section, photographerName });
      await newImage.save();
      res.status(201).json(newImage);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // מחליפים תמונה במחיקה והוספה, ולכן כאן משתנה רק שם הצלמת
  put: async (req, res) => {
    const { id } = req.params;
    const { photographerName } = req.body;
    if (typeof photographerName !== "string") {
      return res.status(400).json({ message: "שם הצלמת אינו תקין" });
    }
    try {
      const updatedImage = await siteImages.findByIdAndUpdate(
        id,
        { photographerName },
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
      const deletedImage = await siteImages.findByIdAndDelete(id);
      if (!deletedImage) {
        return res.status(404).json({ message: "התמונה לא נמצאה" });
      }
      res.status(200).json(deletedImage);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

export default SiteImagesController;
