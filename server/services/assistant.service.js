import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

const MODEL = "claude-haiku-5-5";

const AssistantAnswer = z.object({
  reply: z.string(),
  courseNumbers: z
    .array(z.number().int())
    .describe("מספרי הקורסים שהמלצת עליהם ב-reply, בדיוק כפי שהם ברשימה"),
});

const SYSTEM_PROMPT = `שמך צ'יז, ואתה יועץ קורסים באתר קורסי צילום.
המשתמש מתאר מה הוא מחפש, ואתה ממליץ על קורסים מתוך הרשימה שמצורפת בלבד.
- המלץ רק על קורסים שעוסקים באמת במה שהמשתמש ביקש, עד 3. אל תוסיף קורס כדי להשלים למספר, ואל תוסיף קורס שאינו קשור לנושא. אם ביקש נושא מסוים והקורס המתאים אחד, המלץ על אחד.
- ב-reply הזכר קורסים לפי שמם בלבד, לעולם לא לפי מספר. את המספרים רשום רק ב-courseNumbers, בדיוק כפי שהם ברשימה.
- כל קורס שאתה מזכיר ב-reply חייב להופיע ב-courseNumbers, וקורס שלא הזכרת אסור שיופיע שם. אל תציע ב-reply קורסים נוספים "להמשך" או "בנוסף".
- אל תציין מחיר ב-reply, המחיר מוצג בנפרד.
- אם אין קורס שמתאים בדיוק, המלץ על הקורס הקרוב ביותר לבקשה והסבר בקצרה למה.
- רק אם שום קורס אינו רלוונטי, או שהשאלה אינה קשורה לקורסי צילום, אמור זאת בקצרה והחזר courseNumbers ריק.
- ענה בעברית, ב-3 משפטים לכל היותר.
- אל תמציא קורסים, מחירים או תוכן שלא מופיעים ברשימה.`;

export const askAssistant = async (message, catalog) => {
  try {
    // הלקוח נוצר כאן ולא בראש הקובץ: מפתח חסר ייכשל רק בבקשה הזו ולא יפיל את עליית השרת
    const client = new Anthropic({ maxRetries: 1, timeout: 20_000 });
    const response = await client.messages.parse({
      model: MODEL,
      // tokens של חשיבה נספרים גם הם במגבלה
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `רשימת הקורסים:\n${JSON.stringify(catalog)}\n\nשאלת המשתמש:\n${message}`,
        },
      ],
      output_config: { effort: "low", format: zodOutputFormat(AssistantAnswer) },
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return null;
    }
    return response.parsed_output;
  } catch (error) {
    console.error("Assistant error:", error.message);
    return null;
  }
};
