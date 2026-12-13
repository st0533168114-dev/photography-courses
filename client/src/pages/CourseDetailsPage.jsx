import { useEffect } from "react";
import Header from "../layout/Header.jsx";
import Footer from "../layout/Footer.jsx";
import AddToCartButton from "../components/AddToCartButton";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getCourses, clearCoursesError } from "../redux/slices/coursesSlice";
import { getCategories } from "../redux/slices/categoriesSlice";
import styles from "../css/pages/CourseDetailsPage.module.css";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const getSaleTimeLeftText = (saleEndsAt) => {
  const msLeft = new Date(saleEndsAt) - new Date();
  if (msLeft >= DAY_MS) return `נשארו ${Math.ceil(msLeft / DAY_MS)} ימים במחיר המבצע`;
  if (msLeft > HOUR_MS) return `נשארו ${Math.ceil(msLeft / HOUR_MS)} שעות במחיר המבצע`;
  return "נשארה פחות משעה למבצע";
};

export default function CourseDetailsPage() {
  const {courseId}=useParams();
  const dispatch=useDispatch();
  const coursesList=useSelector((state)=>state.courses.coursesList);
  const coursesListStatus = useSelector((state) => state.courses.listStatus);
  const isLoading=useSelector((state)=>state.courses.isLoading);
  const error=useSelector((state)=>state.courses.error);
  const course=coursesList.find((c)=>c._id===courseId);
  const categoriesList = useSelector((state) => state.categories.categoriesList || []);
  const categoriesListStatus = useSelector((state) => state.categories.listStatus);

  useEffect(() => {
    // שגיאה ממוטציה שנכשלה נשארת בסטור הגלובלי ולא מתנקה לבד
    dispatch(clearCoursesError());
  }, [dispatch]);

  useEffect(() => {
    if (coursesListStatus === "idle") {
      dispatch(getCourses());
    }
  }, [dispatch, coursesListStatus]);

  useEffect(() => {
    if (categoriesListStatus === "idle") {
      dispatch(getCategories());
    }
  }, [dispatch, categoriesListStatus]);

  if (isLoading) return <p className={styles.status}>טוען נתונים...</p>;
  if (error) return <p className={styles.error}>שגיאה: {error}</p>;
  //מבדיל בין "עדיין בטעינה" ל"קורס לא קיים", כדי לא להיתקע על הודעת טעינה לצמיתות
  if (!course) return <p className={styles.status}>קורס לא נמצא.</p>;

  const isOnSale = course.status === "available" && course.currentPrice < course.price;
  const category = categoriesList.find((c) => c._id === course.categoryId);

  return (
    <>
      <Header></Header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={styles.title}>{course.courseName}</h1>
            {category && <p className={styles.category}>{category.categoryName}</p>}
          </div>
          <img className={styles.heroImage} src={course.courseImage} alt="" />
        </section>

        <div className={styles.layout}>
          <aside className={styles.purchaseCard}>
            <p className={styles.price}>
              <span>{isOnSale ? course.currentPrice : course.price} ₪</span>
              {isOnSale && <span className={styles.oldPrice}>{course.price} ₪</span>}
            </p>
            {isOnSale && <p className={styles.saleEnds}>{getSaleTimeLeftText(course.saleEndsAt)}</p>}
            {course.status !== "available" && (
              <p className={styles.unavailableNote}>הקורס אינו זמין לרכישה כעת</p>
            )}
            <AddToCartButton courseId={course._id} isAvailable={course.status === "available"} />
            <p className={styles.accessNote}>✓ גישה ללא הגבלת זמן</p>
          </aside>

          <div className={styles.content}>
            <p className={styles.description}>{course.courseDescription}</p>
            <h2 className={styles.contentTitle}>תוכן הקורס:</h2>
            <ul className={styles.contentList}>
              {Array.isArray(course.courseContent) ? (
                course.courseContent.map((item, index) => (
                  <li key={index} className={styles.contentItem}>
                    {item}
                  </li>
                ))
              ) : (
                <li className={styles.contentItem}>{course.courseContent}</li>
              )}
            </ul>
          </div>
        </div>
      </main>
      <Footer></Footer>
    </>
  );
}
