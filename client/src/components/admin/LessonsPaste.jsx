import { useState } from "react";
import DataTable from "../DataTable";
import styles from "../../css/components/admin/LessonsPaste.module.css";

const COLUMNS = [
  { key: "_id", label: "שורה", align: "center" },
  { key: "title", label: "שם" },
  {
    key: "videoUrl",
    label: "קישור",
    render: (videoUrl) => <span className={styles.url}>{videoUrl}</span>,
  },
  { key: "duration", label: "משך" },
  {
    key: "errors",
    label: "בדיקה",
    render: (errors) =>
      errors.length === 0 ? (
        <span className={styles.valid}>✓ תקין</span>
      ) : (
        <span className={styles.invalid}>{errors.join(", ")}</span>
      ),
  },
];

const getRowErrors = (row, rows, lessons) => {
  const errors = [];

  if (!row.title) {
    errors.push("חסר שם");
  }

  if (!row.videoUrl) {
    errors.push("חסר קישור");
  } else if (!row.videoUrl.startsWith("https://")) {
    errors.push("הקישור חייב להתחיל ב-https");
  } else {
    const firstRow = rows.find((other) => other.videoUrl === row.videoUrl);
    if (firstRow._id !== row._id) {
      errors.push(`הקישור כבר מופיע בשורה ${firstRow._id}`);
    }
    const lessonIndex = lessons.findIndex((lesson) => lesson.videoUrl.trim() === row.videoUrl);
    if (lessonIndex !== -1) {
      errors.push(`הקישור כבר קיים בשיעור ${lessonIndex + 1}`);
    }
  }

  if (row.hasExtraCells) {
    errors.push("יש יותר משלוש עמודות");
  }

  return errors;
};

const parseRows = (text, lessons) => {
  const rows = text
    .split("\n")
    .filter((line) => line.trim())
    .map((line, index) => {
      const [title, videoUrl = "", duration = "", ...extraCells] = line
        .split("\t")
        .map((cell) => cell.trim());
      return { _id: index + 1, title, videoUrl, duration, hasExtraCells: extraCells.length > 0 };
    });

  return rows.map((row) => ({ ...row, errors: getRowErrors(row, rows, lessons) }));
};

export default function LessonsPaste(props) {
  const { lessons, onAdd } = props;
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");

  const rows = parseRows(text, lessons);
  const invalidCount = rows.filter((row) => row.errors.length > 0).length;

  const handleAdd = () => {
    onAdd(rows.map(({ title, videoUrl, duration }) => ({ title, videoUrl, duration })));
    setText("");
    setIsOpen(false);
  };

  return (
    <div className={styles.paste}>
      <button
        type="button"
        className={styles.toggleBtn}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        הדבקה מאקסל
      </button>

      {isOpen && (
        <div className={styles.panel}>
          <p className={styles.hint}>
            מעתיקים מאקסל שלוש עמודות: שם, קישור ומשך, רק בשורות השיעורים של הקורס הזה. השיעורים
            נשמרים רק אחרי &quot;הוספה לרשימה&quot; ו&quot;שמור&quot;.
          </p>
          {/* בדיקת איות בדפדפן עלולה לשלוח את הקישורים לשירות חיצוני */}
          <textarea
            className={styles.textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows="6"
            wrap="off"
            spellCheck={false}
            autoComplete="off"
            placeholder="מדביקים כאן"
            aria-label="שיעורים מאקסל"
          />

          {rows.length > 0 && (
            <>
              <div className={styles.preview}>
                <DataTable columns={COLUMNS} rows={rows} />
              </div>
              <p className={invalidCount > 0 ? styles.invalid : styles.valid} role="status">
                {invalidCount > 0
                  ? `שורות לתיקון: ${invalidCount} מתוך ${rows.length}. אפשר להוסיף רק כשכל השורות תקינות.`
                  : `כל השורות תקינות (${rows.length})`}
              </p>
            </>
          )}

          <button
            type="button"
            className={styles.addBtn}
            onClick={handleAdd}
            disabled={rows.length === 0 || invalidCount > 0}
          >
            הוספה לרשימה
          </button>
        </div>
      )}
    </div>
  );
}
