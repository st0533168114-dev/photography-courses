import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { toEmbedUrl } from "../services/video.service.js";

const BACKUP_DIR = path.resolve(import.meta.dirname, "../../../course-backups");
const mode = process.argv[2] || "--preview";

const backupCourses = async (courses) => {
  const docs = await courses.find().toArray();
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const file = path.join(BACKUP_DIR, `courses-${Date.now()}.json`);
  fs.writeFileSync(file, mongoose.mongo.BSON.EJSON.stringify(docs, null, 2, { relaxed: false }));
  console.log(`גיבוי: ${docs.length} קורסים נשמרו ב-${file}`);
};

const findCoursesToCopy = (courses) =>
  courses
    .find({
      price: 0,
      youtubeLink: { $type: "string", $ne: "" },
      $or: [{ lessons: { $exists: false } }, { lessons: { $size: 0 } }],
    })
    .toArray();

const copyLinks = async (courses, apply) => {
  const found = await findCoursesToCopy(courses);
  let copied = 0;
  for (const course of found) {
    const isValid = toEmbedUrl(course.youtubeLink) !== null;
    console.log(`${isValid ? "תקין" : "לא תקין"} | ${course.courseName} | ${course.youtubeLink}`);
    if (!apply || !isValid) {
      continue;
    }
    const lesson = {
      _id: new mongoose.Types.ObjectId(),
      title: course.courseName,
      videoUrl: course.youtubeLink,
    };
    const result = await courses.updateOne(
      { _id: course._id, $or: [{ lessons: { $exists: false } }, { lessons: { $size: 0 } }] },
      { $set: { lessons: [lesson] } },
    );
    copied += result.modifiedCount;
  }
  console.log(`נמצאו ${found.length} קורסים${apply ? `, הועתקו ${copied}` : " (תצוגה בלבד, לא שונה כלום)"}`);
};

const removeYoutubeLinks = async (courses) => {
  const result = await courses.updateMany({ youtubeLink: { $exists: true } }, { $unset: { youtubeLink: "" } });
  console.log(`youtubeLink נמחק מ-${result.modifiedCount} קורסים`);
};

const run = async () => {
  if (!["--preview", "--apply", "--cleanup"].includes(mode)) {
    throw new Error(`מצב לא מוכר: ${mode}`);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`מסד: ${mongoose.connection.host}/${mongoose.connection.name}`);
  // youtubeLink כבר לא בסכמה, ולכן עובדים ישירות על האוסף
  const courses = mongoose.connection.collection("courses");

  if (mode === "--preview") {
    await copyLinks(courses, false);
  } else if (mode === "--apply") {
    await backupCourses(courses);
    await copyLinks(courses, true);
  } else {
    await backupCourses(courses);
    await removeYoutubeLinks(courses);
  }
};

try {
  await run();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
