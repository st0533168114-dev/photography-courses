import recommendations from "../models/recommendation.js";

const RecommendationsController = {
  get: async (req, res) => {
    try {
      const recommendationList = await recommendations.find({});
      res.status(200).json(recommendationList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  getById: async (req, res) => {
    const { id } = req.params;
    try {
      const recommendation = await recommendations.findById(id);
      if (!recommendation) {
        return res.status(404).json({ message: "התגובה לא נמצאה" });
      }
      res.status(200).json(recommendation);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  post: async (req, res) => {
    const { name, text } = req.body;
    if (!name || !text) {
      return res.status(400).json({ message: "יש למלא שם ותגובה" });
    }
    try {
      const newRecommendation = new recommendations({ name, text });
      await newRecommendation.save();
      res.status(201).json(newRecommendation);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  put: async (req, res) => {
    const { id } = req.params;
    const { name, text } = req.body;
    if (!name || !text) {
      return res.status(400).json({ message: "יש למלא שם ותגובה" });
    }
    try {
      const updatedRecommendation = await recommendations.findByIdAndUpdate(
        id,
        { name, text },
        { returnDocument: "after", runValidators: true }
      );
      if (!updatedRecommendation) {
        return res.status(404).json({ message: "התגובה לא נמצאה" });
      }
      res.status(200).json(updatedRecommendation);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  delete: async (req, res) => {
    const { id } = req.params;
    try {
      const deletedRecommendation = await recommendations.findByIdAndDelete(id);
      if (!deletedRecommendation) {
        return res.status(404).json({ message: "התגובה לא נמצאה" });
      }
      res.status(200).json(deletedRecommendation);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

export default RecommendationsController;
