import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import { getCourseLessons } from "../api/coursesApi";
import { logoutUser } from "../redux/slices/authSlice";
import styles from "../css/pages/CoursePlayerPage.module.css";

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [canPurchase, setCanPurchase] = useState(false);

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setCanPurchase(false);
        const data = await getCourseLessons(courseId);
        setCourse(data);
        setSelectedLessonId(data.lessons[0]?._id);
      } catch (err) {
        const message = err.response?.data?.message;
        if (err.response?.status === 401) {
          // כשה-token פג, המשתמש עדיין מסומן כמחובר. בלי ניתוק, עמוד ההתחברות יחזיר אותו לכאן שוב ושוב
          dispatch(logoutUser());
          navigate("/login", {
            replace: true,
            state: { from: `/course/${courseId}/watch`, message },
          });
          return;
        }
        setError(message || "נכשלה טעינת הקורס");
        // במקרה שהמשתמש לא רשום לקורס, הקישור לעמוד הקורס מוצג רק אם השרת אישר שאפשר לקנות אותו
        setCanPurchase(Boolean(err.response?.data?.canPurchase));
      } finally {
        setIsLoading(false);
      }
    };

    fetchLessons();
  }, [courseId, dispatch, navigate]);

  const lessons = course?.lessons || [];
  const selectedLesson = lessons.find((lesson) => lesson._id === selectedLessonId);

  return (
    <>
      <Header />
      <main className={styles.main}>
        {isLoading && <p className={styles.status}>טוען נתונים...</p>}

        {!isLoading && error && (
          <div className={styles.error}>
            <p>שגיאה: {error}</p>
            {canPurchase && <Link to={`/course/${courseId}`}>לעמוד הקורס</Link>}
          </div>
        )}

        {!isLoading && !error && course && (
          <div className={styles.layout}>
            <aside className={styles.sidebar}>
              <img className={styles.image} src={course.courseImage} alt={course.courseName} />
              <h1 className={styles.courseName}>{course.courseName}</h1>
              <ul className={styles.lessonList}>
                {lessons.map((lesson) => (
                  <li key={lesson._id}>
                    <button
                      type="button"
                      className={`${styles.lessonButton} ${lesson._id === selectedLessonId ? styles.selected : ""}`}
                      aria-current={lesson._id === selectedLessonId ? "true" : undefined}
                      onClick={() => setSelectedLessonId(lesson._id)}
                    >
                      <span>{lesson.title}</span>
                      {lesson.duration && <span className={styles.duration}>{lesson.duration}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </aside>

            <section className={styles.player}>
              {!selectedLesson && <p className={styles.status}>עדיין אין שיעורים בקורס הזה</p>}
              {selectedLesson && !selectedLesson.embedUrl && (
                <p className={styles.status}>לא ניתן להציג את השיעור הזה</p>
              )}
              {selectedLesson?.embedUrl && (
                <iframe
                  key={selectedLesson._id}
                  className={styles.video}
                  src={selectedLesson.embedUrl}
                  title={selectedLesson.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              )}
              {selectedLesson && <h2 className={styles.lessonTitle}>{selectedLesson.title}</h2>}
            </section>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
