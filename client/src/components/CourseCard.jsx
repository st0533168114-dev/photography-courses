import { useNavigate } from "react-router-dom";
import AddToCartButton from "./AddToCartButton";
import styles from "../css/components/CourseCard.module.css";

export default function CourseCard(props) {
  const { course } = props;
  const navigate = useNavigate();

  if (!course) return <p className={styles.loading}>טוען נתונים...</p>;

  const isAvailable = course.status === "available";
  const isPaid = course.price > 0;
  const isOnSale = isAvailable && course.currentPrice < course.price;
  const isClickable = isPaid || isAvailable;
  const cardClass = [
    styles.card,
    !isAvailable && styles.unavailable,
    !isClickable && styles.notClickable,
  ].filter(Boolean).join(" ");

  // קורס חינמי אינו נמכר ולכן אין לו עמוד פרטים - הלחיצה פותחת ישירות את עמוד הצפייה
  const handleCardClick = () => {
    if (isPaid) {
      navigate(`/course/${course._id}`);
    } else if (isAvailable) {
      navigate(`/course/${course._id}/watch`);
    }
  };

  // הכפתורים יושבים בתוך הכרטיס הלחיץ - עצירת ההתפשטות מונעת הפעלה כפולה
  const handleViewDetails = (e) => {
    e.stopPropagation();
    navigate(`/course/${course._id}`);
  };

  const handleWatchNow = (e) => {
    e.stopPropagation();
    navigate(`/course/${course._id}/watch`);
  };

  return (
    <div className={cardClass} onClick={handleCardClick}>
      <div className={styles.imageWrapper}>
        <img className={styles.image} src={course.courseImage} alt={course.courseName} />
        {isOnSale && <span className={styles.saleBadge}>מבצע -{course.discountPercent}%</span>}
        {!isAvailable && <div className={styles.unavailableBanner}>לא זמין כעת</div>}
      </div>
      <div className={styles.body}>
        <h2 className={styles.title}>{course.courseName}</h2>
        <p className={styles.price}>
          <span>מחיר: {isOnSale ? course.currentPrice : course.price} ₪</span>
          {isOnSale && <span className={styles.oldPrice}>{course.price} ₪</span>}
        </p>
        <div className={styles.actions}>
          {isPaid ? (
            <>
              <AddToCartButton courseId={course._id} isAvailable={isAvailable} />
              {!isAvailable && (
                <button type="button" className={styles.actionButton} onClick={handleViewDetails}>
                  לצפייה בפרטי הקורס
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className={styles.actionButton}
              disabled={!isAvailable}
              onClick={handleWatchNow}
            >
              היכנסו לצפייה מיידית
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
