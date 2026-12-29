import styles from "../css/components/RobotIcon.module.css";

export default function RobotIcon(props) {
  const { className } = props;

  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <line className={styles.line} x1="16" y1="6" x2="16" y2="9" />
      <circle className={styles.eye} cx="16" cy="4.5" r="2" />
      <rect className={styles.line} x="2" y="15" width="3" height="7" rx="1.5" />
      <rect className={styles.line} x="27" y="15" width="3" height="7" rx="1.5" />
      <rect className={styles.head} x="5" y="9" width="22" height="18" rx="6" />
      <circle className={styles.eye} cx="12" cy="17" r="2.5" />
      <circle className={styles.eye} cx="20" cy="17" r="2.5" />
      <line className={styles.line} x1="12" y1="23" x2="20" y2="23" />
    </svg>
  );
}
