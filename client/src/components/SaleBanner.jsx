import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getCourses } from "../redux/slices/coursesSlice";
import styles from "../css/components/SaleBanner.module.css";

// עם מבצע אחד או שניים הפס קצר מהמסך, ולכן הרשימה חוזרת כמה פעמים כדי שהתנועה תהיה רציפה
const LIST_REPEATS = 4;

export default function SaleBanner() {
  const dispatch = useDispatch();
  const coursesList = useSelector((state) => state.courses.coursesList || []);
  const coursesListStatus = useSelector((state) => state.courses.listStatus);

  useEffect(() => {
    if (coursesListStatus === "idle") {
      dispatch(getCourses());
    }
  }, [dispatch, coursesListStatus]);

  const saleCourses = coursesList.filter(
    (course) => course.status === "available" && course.currentPrice < course.price
  );
  if (saleCourses.length === 0) return null;

  const items = Array.from({ length: LIST_REPEATS }, () => saleCourses).flat();

  // הקבוצה השנייה היא עותק של הראשונה, כדי שהלולאה תהיה חלקה
  return (
    <div className={styles.banner}>
      <div className={styles.track} style={{ "--item-count": items.length }}>
        {[0, 1].map((copy) => (
          <div key={copy} className={styles.group}>
            {items.map((course, index) => (
              <Link
                key={`${course._id}-${index}`}
                to={`/course/${course._id}`}
                className={styles.item}
              >
                <strong>מבצע</strong> {course.courseName} · {course.discountPercent}% הנחה
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
