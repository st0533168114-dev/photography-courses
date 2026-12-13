import styles from "../css/components/RecommendationItem.module.css";

export default function RecommendationItem(props) {
  const { recommendation } = props;

  return (
    <figure className={styles.card}>
      <blockquote className={styles.text}>{recommendation.text}</blockquote>
      <figcaption className={styles.name}>{recommendation.name}</figcaption>
    </figure>
  );
}
