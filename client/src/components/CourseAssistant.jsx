import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import RobotIcon from "./RobotIcon";
import { askAssistant } from "../api/assistantApi";
import styles from "../css/components/CourseAssistant.module.css";

const MAX_MESSAGE_LENGTH = 300;

export default function CourseAssistant() {
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState("");

  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleNewQuestion = () => {
    setAnswer(null);
    setMessage("");
    setError("");
  };

  const handleLogin = () => {
    navigate("/login", {
      state: { from: location.pathname, message: "כדי לשאול את עוזר הקורסים עליך להתחבר לחשבונך" },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      setIsAsking(true);
      setError("");
      setAnswer(null);
      const result = await askAssistant(message);
      setAnswer(result);
    } catch (err) {
      setError(err.response?.data?.message || "אופס, תקלה זמנית. נסו שוב מאוחר יותר.");
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      {isOpen && (
        <div className={styles.panel}>
          <div className={styles.header}>
            <div className={styles.identity}>
              <span className={styles.avatar}>
                <RobotIcon className={styles.avatarIcon} />
              </span>
              <div className={styles.identityText}>
                <h3 className={styles.title}>צ'יז</h3>
                <span className={styles.subtitle}>
                  <span className={styles.onlineDot} />
                  עוזר הקורסים
                </span>
              </div>
            </div>
            <button className={styles.close} type="button" onClick={handleToggle} aria-label="סגירה" title="סגירה">
              ✕
            </button>
          </div>

          <div className={styles.body}>
            {!answer && <p className={styles.bubble}>היי! מה תרצו ללמוד? ספרו לי ואמצא לכם קורס מתאים.</p>}

            {!isLoggedIn && (
              <>
                <p className={styles.hint}>כדי לשאול אותי ולקבל המלצה על קורס מתאים, צריך להתחבר.</p>
                <button className={styles.submit} type="button" onClick={handleLogin}>
                  להתחברות
                </button>
              </>
            )}

            {isLoggedIn && (
              <>
                {!answer && (
                  <form className={styles.form} onSubmit={handleSubmit}>
                    <textarea
                      className={styles.input}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={MAX_MESSAGE_LENGTH}
                      rows={3}
                      placeholder="למשל: אני מתחילה ורוצה ללמוד צילום ילדים"
                    />
                    <button className={styles.submit} type="submit" disabled={isAsking || !message.trim()}>
                      {isAsking ? "חושב..." : "שליחה"}
                    </button>
                  </form>
                )}

                {error && <p className={styles.error}>{error}</p>}

                {answer && (
                  <div className={styles.answer}>
                    <p className={styles.reply}>{answer.reply}</p>
                    {answer.courses.map((course) => (
                      <Link key={course._id} to={`/course/${course._id}`} className={styles.course}>
                        <img className={styles.courseImage} src={course.courseImage} alt="" />
                        <span className={styles.courseName}>{course.courseName}</span>
                        <span className={styles.coursePrice}>{course.currentPrice} ₪</span>
                      </Link>
                    ))}
                    <button className={styles.submit} type="button" onClick={handleNewQuestion}>
                      שאלה נוספת
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {!isOpen && (
        <button className={styles.toggle} type="button" onClick={handleToggle} aria-expanded={isOpen}>
          <span className={styles.avatar}>
            <RobotIcon className={styles.avatarIcon} />
          </span>
          <span className={styles.toggleText}>
            <span className={styles.toggleName}>הי, אני צ'יז</span>
            <span className={styles.toggleHint}>צריכים עזרה בבחירת קורס?</span>
          </span>
        </button>
      )}
    </div>
  );
}
