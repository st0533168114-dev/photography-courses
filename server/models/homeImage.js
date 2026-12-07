import mongoose from "mongoose";

export const HOME_IMAGE_SECTIONS = ["hero", "gallery"];

const HomeImageSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      enum: HOME_IMAGE_SECTIONS,
      required: true,
    },
    // מוצג בגלריה בלבד
    photographerName: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("homeImages", HomeImageSchema);
