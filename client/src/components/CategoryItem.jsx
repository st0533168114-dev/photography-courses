import { Link } from "react-router-dom";
import styles from "../css/components/CategoryItem.module.css";

const getCountLabel = (count) => {
  if (!count) return "בקרוב";
  if (count === 1) return "קורס אחד";
  return `${count} קורסים`;
};

export default function CategoryItem(props) {
  const { category } = props;

  return (
    <Link to={`/courses/${category._id}`} className={styles.card}>
      {category.categoryImage && (
        <img src={category.categoryImage} alt="" className={styles.image} />
      )}
      <div className={styles.overlay}>
        <h3 className={styles.title}>{category.categoryName}</h3>
        <span className={styles.count}>{getCountLabel(category.coursesCount)}</span>
      </div>
    </Link>
  );
}
