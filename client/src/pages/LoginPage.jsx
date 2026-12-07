import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../redux/slices/authSlice";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import { validateLogin } from "../constants/userValidation";
import styles from "../css/pages/LoginPage.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";
  const loginMessage = location.state?.message;

  const { isLoading, isLoggedIn } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isLoggedIn) {
      navigate(redirectTo, { replace: true });
    }
  }, [isLoggedIn, navigate, redirectTo]);

  const handleLogin = async (e) => {
    e.preventDefault();

    setFormError(null);
    const errors = validateLogin({ email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    const resultAction = await dispatch(loginUser({ email, password }));

    if (loginUser.rejected.match(resultAction)) {
      setFormError(resultAction.payload || "פרטי התחברות שגויים או שאינך רשום במערכת");
    }
  };

  return (
    <>
      <Header />
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>התחברות</h1>

          {loginMessage && !formError && <p className={styles.info}>{loginMessage}</p>}
          {formError && <div className={styles.error}>{formError}</div>}

          <form className={styles.form} onSubmit={handleLogin} noValidate>
            <div className={styles.field}>
              <input
                className={styles.input}
                type="email"
                placeholder="אימייל"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {fieldErrors.email && <p className={styles.fieldError}>{fieldErrors.email}</p>}
            </div>
            <div className={styles.field}>
              <input
                className={styles.input}
                type="password"
                placeholder="סיסמה"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {fieldErrors.password && <p className={styles.fieldError}>{fieldErrors.password}</p>}
            </div>
            <button className={styles.submitButton} type="submit" disabled={isLoading}>
              {isLoading ? "מתחבר..." : "כניסה"}
            </button>
          </form>

          <p className={styles.footerText}>
            אין לך חשבון? <button className={styles.linkButton} onClick={() => navigate("/signup")}>להרשמה</button>
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
}
