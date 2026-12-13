import { Link } from "react-router-dom";
import styles from "../css/components/StartLearningSection.module.css";

export default function StartLearningSection() {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>מוכנה להתחיל לצלם?</h2>
      <p className={styles.text}>בחרי קורס והתחילי ללמוד בקצב שלך.</p>
      <Link to="/categories" className={styles.button}>לבחירת קורס</Link>
    </section>
  );
}
