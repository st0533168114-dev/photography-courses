import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../redux/slices/authSlice";
import { useNavigate } from "react-router-dom";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import { validateUser } from "../constants/userValidation";
import styles from "../css/pages/SignUpPage.module.css";

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, isLoggedIn } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/");
    }
  }, [isLoggedIn, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setFormError(null);
    const errors = validateUser(formData);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    const resultAction = await dispatch(registerUser(formData));

    if (registerUser.rejected.match(resultAction)) {
      setFormError(resultAction.payload || "ההרשמה נכשלה. ייתכן שהאימייל כבר קיים במערכת");
    }
  };

  return (
    <>
      <Header />
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>הרשמה</h1>
          {formError && <div className={styles.error}>{formError}</div>}
          <form className={styles.form} onSubmit={handleRegister} noValidate>
            <div className={styles.field}>
              <input
                className={styles.input}
                type="text"
                name="firstName"
                placeholder="שם פרטי"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              {fieldErrors.firstName && <p className={styles.fieldError}>{fieldErrors.firstName}</p>}
            </div>
            <div className={styles.field}>
              <input
                className={styles.input}
                type="text"
                name="lastName"
                placeholder="שם משפחה"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
              {fieldErrors.lastName && <p className={styles.fieldError}>{fieldErrors.lastName}</p>}
            </div>
            <div className={styles.field}>
              <input
                className={styles.input}
                type="text"
                name="phoneNumber"
                placeholder="טלפון"
                value={formData.phoneNumber}
                onChange={handleChange}
                required
              />
              {fieldErrors.phoneNumber && <p className={styles.fieldError}>{fieldErrors.phoneNumber}</p>}
            </div>
            <div className={styles.field}>
              <input
                className={styles.input}
                type="email"
                name="email"
                placeholder="אימייל"
                value={formData.email}
                onChange={handleChange}
                required
              />
              {fieldErrors.email && <p className={styles.fieldError}>{fieldErrors.email}</p>}
            </div>

            <div className={styles.field}>
              <div className={styles.passwordRow}>
                <input
                  className={styles.input}
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="סיסמה"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button className={styles.toggleButton} type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? "הסתר" : "הצג"}
                </button>
              </div>
              {fieldErrors.password && <p className={styles.fieldError}>{fieldErrors.password}</p>}
            </div>

            <button className={styles.submitButton} type="submit" disabled={isLoading}>
              {isLoading ? "נרשם..." : "הרשמה"}
            </button>
          </form>

          <p className={styles.footerText}>
            כבר יש לך חשבון? <button className={styles.linkButton} onClick={() => navigate("/login")}>להתחברות</button>
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
}
