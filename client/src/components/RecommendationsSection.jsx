import { useEffect, useState } from "react";
import RecommendationItem from "./RecommendationItem";
import { getRecommendations } from "../api/recommendationApi";
import styles from "../css/components/RecommendationsSection.module.css";

const INITIAL_COUNT = 6;

export default function RecommendationsSection() {
  const [recommendationsList, setRecommendationsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const data = await getRecommendations();
        setRecommendationsList(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.response?.data?.message || "נכשלה טעינת ההמלצות");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  if (!isLoading && !error && recommendationsList.length === 0) return null;

  const visibleRecommendations = showAll
    ? recommendationsList
    : recommendationsList.slice(0, INITIAL_COUNT);

  return (
    <div className={styles.section}>
      <h2 className={styles.heading}>מה אומרות הבוגרות</h2>

      {isLoading && <p>טוען המלצות...</p>}
      {error && <p className={styles.error}>שגיאה: {error}</p>}

      <div className={styles.grid}>
        {visibleRecommendations.map((recommendation) => (
          <RecommendationItem key={recommendation._id} recommendation={recommendation} />
        ))}
      </div>

      {recommendationsList.length > INITIAL_COUNT && (
        <button
          type="button"
          className={styles.moreButton}
          onClick={() => setShowAll((prev) => !prev)}
          aria-expanded={showAll}
        >
          {showAll ? "הצגת פחות" : "הצגת עוד"}
        </button>
      )}
    </div>
  );
}
