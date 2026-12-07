import { nanoid } from "@reduxjs/toolkit";
import LessonsPaste from "./LessonsPaste";
import styles from "../../css/components/admin/LessonsEditor.module.css";

export default function LessonsEditor(props) {
  const { lessons, onChange, errors = {} } = props;

  const handleAdd = () => {
    onChange([...lessons, { key: nanoid(), title: "", videoUrl: "", duration: "" }]);
  };

  const handleAddPasted = (pastedLessons) => {
    onChange([...lessons, ...pastedLessons.map((lesson) => ({ ...lesson, key: nanoid() }))]);
  };

  const handleLessonChange = (key, e) => {
    const { name, value } = e.target;
    onChange(lessons.map((lesson) => (lesson.key === key ? { ...lesson, [name]: value } : lesson)));
  };

  const handleRemove = (key) => {
    onChange(lessons.filter((lesson) => lesson.key !== key));
  };

  const handleMove = (index, newIndex) => {
    const reordered = [...lessons];
    [reordered[index], reordered[newIndex]] = [reordered[newIndex], reordered[index]];
    onChange(reordered);
  };
//מניעת  שליחה בטעות על ידי אנטר
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
  };

  return (
    <div className={styles.editor}>
      {lessons.length === 0 && <p className={styles.empty}>עדיין אין שיעורים בקורס</p>}

      <ol className={styles.list}>
        {lessons.map((lesson, index) => (
          <li key={lesson.key} className={styles.lesson}>
            <div className={styles.lessonHeader}>
              <span className={styles.lessonNumber}>שיעור {index + 1}</span>
              <button
                type="button"
                className={styles.moveBtn}
                onClick={() => handleMove(index, index - 1)}
                disabled={index === 0}
                title="הזזה למעלה"
                aria-label={`הזזת שיעור ${index + 1} למעלה`}
              >
                ↑
              </button>
              <button
                type="button"
                className={styles.moveBtn}
                onClick={() => handleMove(index, index + 1)}
                disabled={index === lessons.length - 1}
                title="הזזה למטה"
                aria-label={`הזזת שיעור ${index + 1} למטה`}
              >
                ↓
              </button>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => handleRemove(lesson.key)}
                aria-label={`הסרת שיעור ${index + 1}`}
              >
                הסר
              </button>
            </div>

            <div className={styles.fields}>
              <input
                type="text"
                name="title"
                value={lesson.title}
                onChange={(e) => handleLessonChange(lesson.key, e)}
                onKeyDown={handleKeyDown}
                required
                placeholder="שם השיעור *"
                aria-label={`שם שיעור ${index + 1}`}
              />
              <input
                type="text"
                name="duration"
                value={lesson.duration}
                onChange={(e) => handleLessonChange(lesson.key, e)}
                onKeyDown={handleKeyDown}
                placeholder="משך"
                aria-label={`משך שיעור ${index + 1}`}
              />
              <input
                type="url"
                name="videoUrl"
                className={styles.urlInput}
                value={lesson.videoUrl}
                onChange={(e) => handleLessonChange(lesson.key, e)}
                onKeyDown={handleKeyDown}
                required
                pattern="https://.*"
                title="הקישור חייב להתחיל ב-https://"
                placeholder="קישור לסרטון ב-Vimeo או ב-YouTube *"
                aria-label={`קישור לסרטון של שיעור ${index + 1}`}
              />
            </div>
            {errors[lesson.key] && <p className={styles.fieldError}>{errors[lesson.key]}</p>}
          </li>
        ))}
      </ol>

      <button type="button" className={styles.addBtn} onClick={handleAdd}>
        + הוספת שיעור
      </button>

      <LessonsPaste lessons={lessons} onAdd={handleAddPasted} />
    </div>
  );
}
