import courses from "../models/course.js";
import { askAssistant } from "../services/assistant.service.js";

const MAX_MESSAGE_LENGTH = 300;
const MAX_RECOMMENDED_COURSES = 3;
const MAX_DESCRIPTION_LENGTH = 300;

const AssistantController = {
  ask: async (req, res) => {
    const { message } = req.body;
    if (typeof message !== "string" || !message.trim() || message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ message: `יש לכתוב שאלה באורך של עד ${MAX_MESSAGE_LENGTH} תווים` });
    }
    try {
      const availableCourses = await courses
        .find({ status: "available" })
        .select("courseName courseImage price categoryId courseDescription discountPercent saleEndsAt")
        .populate("categoryId", "categoryName");
      if (availableCourses.length === 0) {
        return res.status(200).json({ reply: "אין כרגע קורסים זמינים להמלצה", courses: [] });
      }

      // מספר קצר במקום ה-_id, כי המודל טועה בהעתקת מזהים ארוכים
      const catalog = availableCourses.map((course, index) => ({
        number: index + 1,
        courseName: course.courseName,
        category: course.categoryId?.categoryName,
        description: course.courseDescription.slice(0, MAX_DESCRIPTION_LENGTH),
        price: course.currentPrice,
      }));
      const answer = await askAssistant(message.trim(), catalog);
      if (!answer) {
        return res.status(503).json({ message: "העוזר אינו זמין כרגע, נסו שוב מאוחר יותר" });
      }

      // המודל רק בוחר מספרים. הקורסים והמחירים נלקחים מהמסד, וכל מספר שאינו בקטלוג נזרק
      const recommended = [...new Set(answer.courseNumbers)]
        .map((number) => availableCourses[number - 1])
        .filter(Boolean)
        .slice(0, MAX_RECOMMENDED_COURSES)
        .map(({ _id, courseName, courseImage, price, currentPrice }) => ({
          _id,
          courseName,
          courseImage,
          price,
          currentPrice,
        }));
      res.status(200).json({ reply: answer.reply, courses: recommended });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};
export default AssistantController;
