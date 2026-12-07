import "dotenv/config";
import mongoose from "mongoose";
import homeImages from "../models/homeImage.js";

const CLOUDINARY_BASE = "https://res.cloudinary.com/tcs2p8ac/image/upload/w_1920,c_limit,q_auto,f_webp";

// 8 תמונות הבאנר שהיו כתובות בקוד של WellcomeSection, כדי שדף הבית לא יתרוקן במעבר למסד
const HERO_IMAGES = [
  `${CLOUDINARY_BASE}/v1792076553/1Q3A9517_-_%D7%A2%D7%95%D7%AA%D7%A7-Y2flmcgv.jpg`,
  `${CLOUDINARY_BASE}/v1792076551/1Q3A8836-DgVUDjjl.jpg`,
  `${CLOUDINARY_BASE}/v1792076551/1Q3A9257_copy-Cwll_37m.jpg`,
  `${CLOUDINARY_BASE}/v1792076550/1Q3A0424_copy-D5qj4py7.jpg`,
  `${CLOUDINARY_BASE}/v1792076549/1Q3A0466_-_%D7%A2%D7%95%D7%AA%D7%A7-D_4uYDxJ.jpg`,
  `${CLOUDINARY_BASE}/v1792076549/1Q3A2771_copy-B2GuQsis.jpg`,
  `${CLOUDINARY_BASE}/v1792076549/469A3703-CSYFhqnp.jpg`,
  `${CLOUDINARY_BASE}/v1792076549/1Q3A1715-BO7esbxm.jpg`,
];

const mode = process.argv[2] || "--preview";

const run = async () => {
  if (!["--preview", "--apply"].includes(mode)) {
    throw new Error(`מצב לא מוכר: ${mode}`);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`מסד: ${mongoose.connection.host}/${mongoose.connection.name}`);

  // הרצה חוזרת לא מכפילה תמונות: מכניסים רק כשאין עדיין תמונות באנר
  const existing = await homeImages.countDocuments({ section: "hero" });
  if (existing > 0) {
    console.log(`כבר יש ${existing} תמונות באנר במסד, לא הוכנס כלום`);
    return;
  }
  if (mode === "--preview") {
    console.log(`יוכנסו ${HERO_IMAGES.length} תמונות באנר (תצוגה בלבד, לא שונה כלום)`);
    return;
  }
  const docs = HERO_IMAGES.map((imageUrl, order) => ({ imageUrl, section: "hero", order }));
  await homeImages.insertMany(docs);
  console.log(`הוכנסו ${docs.length} תמונות באנר`);
};

try {
  await run();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
