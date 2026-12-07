import mongoose from "mongoose";

export const SITE_IMAGE_SECTIONS = ["hero", "gallery"];

const SiteImageSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    section: {
      type: String,
      enum: SITE_IMAGE_SECTIONS,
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

export default mongoose.model("siteImages", SiteImageSchema);
