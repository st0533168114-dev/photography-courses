import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { CONTACT_NAME, CONTACT_PHONE, CONTACT_EMAIL } from "../constants/contact";
import styles from "../css/layout/Footer.module.css";

export default function Footer() {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const user = useSelector((state) => state.auth.user);

  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.column}>
          <span className={styles.brand}>{CONTACT_NAME}</span>
          <p className={styles.description}>בית ספר דיגיטלי לצילום. קורסים מוקלטים בעברית, לכל רמה.</p>
        </div>

        <nav className={styles.column} aria-label="ניווט תחתון">
          <h2 className={styles.title}>ניווט</h2>
          <NavLink to="/" className={styles.link}>דף הבית</NavLink>
          <NavLink to="/about" className={styles.link}>אודות</NavLink>
          <NavLink to="/categories" className={styles.link}>קורסים</NavLink>
          <NavLink to="/contactUs" className={styles.link}>צור קשר</NavLink>
        </nav>

        <div className={styles.column}>
          <h2 className={styles.title}>החשבון שלי</h2>
          {isLoggedIn ? (
            user?.role === "admin" ? (
              <NavLink to="/admin" className={styles.link}>ניהול</NavLink>
            ) : (
              <NavLink to="/myCourses" className={styles.link}>הקורסים שלי</NavLink>
            )
          ) : (
            <>
              <NavLink to="/login" className={styles.link}>התחברות</NavLink>
              <NavLink to="/signUp" className={styles.link}>הרשמה</NavLink>
            </>
          )}
        </div>

        <div className={styles.column}>
          <h2 className={styles.title}>יצירת קשר</h2>
          <a href={`tel:${CONTACT_PHONE}`} className={styles.link}>{CONTACT_PHONE}</a>
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>{CONTACT_EMAIL}</a>
        </div>
      </div>

      <p className={styles.copyright}>© {year} {CONTACT_NAME} · כל הזכויות שמורות</p>
    </footer>
  );
}
