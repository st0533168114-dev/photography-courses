import { useEffect, useState } from "react";
import { getCoursesCount } from "../api/coursesApi";
import styles from "../css/components/HighlightsBar.module.css";

export default function HighlightsBar() {
  const [coursesCount, setCoursesCount] = useState(null);

  useEffect(() => {
    const fetchCoursesCount = async () => {
      try {
        const count = await getCoursesCount();
        setCoursesCount(count);
      } catch {
        setCoursesCount(null);
      }
    };

    fetchCoursesCount();
  }, []);

  return (
    <section className={styles.bar}>
      {coursesCount !== null && (
        <div className={styles.item}>
          <span className={styles.value}>{coursesCount}</span>
          <span className={styles.label}>קורסים דיגיטליים</span>
        </div>
      )}

      <div className={styles.item}>
        <span className={styles.value}>ללא הגבלת זמן</span>
        <span className={styles.label}>הקורס נשאר אצלך לתמיד</span>
      </div>

      <div className={styles.item}>
        <span className={styles.value}>בקצב שלך</span>
        <span className={styles.label}>לומדים מתי שנוח לך</span>
      </div>
    </section>
  );
}
