import { useNavigate } from "react-router-dom";
import styles from "../css/components/MyCourseItem.module.css";

export default function MyCourseItem(props) {
  const { course } = props;
  const navigate = useNavigate();

  if (!course) return (<p className={styles.loading}>טוען נתונים...</p>
    
  );


  

  return (
    <div className={styles.card}>
      <img className={styles.image} src={course.courseImage} alt={course.courseName} />
      <div className={styles.body}>
        <h2 className={styles.title}>{course.courseName}</h2>
        <button
          type="button"
          className={styles.button}
          onClick={() => navigate(`/course/${course._id}/watch`)}
        >
         כניסה לקורס
        </button>
      </div>
    </div>
  );
}