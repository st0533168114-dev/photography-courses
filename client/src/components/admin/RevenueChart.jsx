import styles from "../../css/components/admin/RevenueChart.module.css";

const MONTHS_TO_SHOW = 6;

export default function RevenueChart(props) {
  const { monthlyRevenue } = props;

  const today = new Date();
  // השרת מחזיר רק חודשים שהיו בהם רכישות, ולכן בונים כאן את כל החודשים וחסר נחשב 0
  const months = Array.from({ length: MONTHS_TO_SHOW }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (MONTHS_TO_SHOW - 1 - index), 1);
    const match = monthlyRevenue.find(
      (item) => item.year === date.getFullYear() && item.month === date.getMonth() + 1
    );
    return {
      label: date.toLocaleDateString("he-IL", { month: "long" }),
      total: match?.total || 0,
    };
  });
  // ה-1 מונע חלוקה באפס כשאין רכישות בכלל
  const maxTotal = Math.max(...months.map((month) => month.total), 1);

  return (
    <div className={styles.chart}>
      {months.map((month) => (
        <div key={month.label} className={styles.column}>
          <span className={styles.value}>₪{month.total.toLocaleString("he-IL")}</span>
          <div className={styles.track}>
            <div className={styles.bar} style={{ height: `${(month.total / maxTotal) * 100}%` }} />
          </div>
          <span className={styles.label}>{month.label}</span>
        </div>
      ))}
    </div>
  );
}
