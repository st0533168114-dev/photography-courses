import { Link } from "react-router-dom";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import styles from "../css/pages/NotFoundPage.module.css";

export default function NotFoundPage() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.card}>
          <p className={styles.code}>404</p>
          <h1 className={styles.title}>הדף לא נמצא</h1>
          <p className={styles.subtitle}>ייתכן שהכתובת שגויה או שהדף הוסר</p>
          <Link to="/" className={styles.homeLink}>
            לדף הבית
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
