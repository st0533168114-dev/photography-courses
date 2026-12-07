import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const BACKUP_DIR = path.resolve(import.meta.dirname, "../../../course-backups");
const mode = process.argv[2] || "--preview";
const normalizedEmail = { $toLower: { $trim: { input: "$email" } } };

const backupUsers = async (users) => {
  const docs = await users.find().toArray();
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const file = path.join(BACKUP_DIR, `users-${Date.now()}.json`);
  fs.writeFileSync(file, mongoose.mongo.BSON.EJSON.stringify(docs, null, 2, { relaxed: false }));
  console.log(`גיבוי: ${docs.length} משתמשים נשמרו ב-${file}`);
};

// האינדקס הייחודי על email ייכשל אם שני מיילים יהיו זהים אחרי ההמרה
const findDuplicateEmails = (users) =>
  users
    .aggregate([
      { $group: { _id: normalizedEmail, emails: { $push: "$email" }, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();

const run = async () => {
  if (!["--preview", "--apply"].includes(mode)) {
    throw new Error(`מצב לא מוכר: ${mode}`);
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`מסד: ${mongoose.connection.host}/${mongoose.connection.name}`);
  // userName כבר לא בסכמה, ולכן עובדים ישירות על האוסף
  const users = mongoose.connection.collection("users");

  const duplicates = await findDuplicateEmails(users);
  if (duplicates.length > 0) {
    duplicates.forEach((dup) => console.log(`כפול: ${dup.emails.join(", ")}`));
    throw new Error("יש מיילים כפולים. יש לתקן אותם ידנית לפני ההרצה");
  }

  const hasIndex = await users.indexExists("userName_1");
  const withUserName = await users.countDocuments({ userName: { $exists: true } });
  const toLower = await users.countDocuments({ $expr: { $ne: ["$email", normalizedEmail] } });
  console.log(`אינדקס userName_1: ${hasIndex ? "קיים" : "לא קיים"}`);
  console.log(`משתמשים עם userName: ${withUserName}`);
  console.log(`מיילים להמרה: ${toLower}`);

  if (mode === "--preview") {
    console.log("תצוגה בלבד, לא שונה כלום");
    return;
  }

  await backupUsers(users);
  if (hasIndex) {
    await users.dropIndex("userName_1");
    console.log("האינדקס userName_1 נמחק");
  }
  const result = await users.updateMany({}, [{ $set: { email: normalizedEmail } }, { $unset: "userName" }]);
  console.log(`עודכנו ${result.modifiedCount} משתמשים`);
};

try {
  await run();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
