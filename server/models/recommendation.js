import mongoose from "mongoose";

const RecommendationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  text: {
    type: String,
    required: true,
    trim: true,
  },
});

export default mongoose.model("recommendations", RecommendationSchema);
