import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DataTable from "../../components/DataTable";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import { getRecommendations, deleteRecommendation } from "../../api/recommendationApi";
import styles from "../../css/pages/admin/AdminRecommendationsPage.module.css";

export default function AdminRecommendationsPage() {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [selectedRecommendationId, setSelectedRecommendationId] = useState(null);

  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        const recommendationList = await getRecommendations();
        setRecommendations(recommendationList);
      } catch (err) {
        setLoadError(err.response?.data?.message || "שגיאה בטעינת ההמלצות");
      } finally {
        setIsLoading(false);
      }
    };
    loadRecommendations();
  }, []);

  const handleConfirmDelete = async () => {
    try {
      await deleteRecommendation(selectedRecommendationId);
      setRecommendations((prev) => prev.filter((item) => item._id !== selectedRecommendationId));
      setActionError(null);
    } catch (err) {
      setActionError(err.response?.data?.message || "שגיאה במחיקת ההמלצה");
    } finally {
      setSelectedRecommendationId(null);
    }
  };

  const columns = [
    { key: "name", label: "שם" },
    { key: "text", label: "המלצה", render: (value) => <span className={styles.text}>{value}</span> },
  ];

  return (
    <div className={styles.container}>
      <AdminPageHeader
        title="ניהול המלצות"
        addLabel="הוסף המלצה"
        onAdd={() => navigate("/admin/recommendations/new")}
      />

      {actionError && <div className={styles.error}>{actionError}</div>}

      <DataTable
        columns={columns}
        rows={recommendations}
        loading={isLoading}
        error={loadError}
        emptyMessage="אין המלצות"
        onEdit={(recommendationId) => navigate(`/admin/recommendations/${recommendationId}/edit`)}
        onDelete={(recommendationId) => setSelectedRecommendationId(recommendationId)}
      />

      <ConfirmDialog
        open={Boolean(selectedRecommendationId)}
        title="מחיקת המלצה"
        message="האם בטוח שברצונך למחוק את ההמלצה?"
        confirmLabel="מחק"
        cancelLabel="ביטול"
        onConfirm={handleConfirmDelete}
        onCancel={() => setSelectedRecommendationId(null)}
        isDangerous={true}
      />
    </div>
  );
}
