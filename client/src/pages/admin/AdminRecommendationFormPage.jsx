import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRecommendationById, addRecommendation, updateRecommendation } from "../../api/recommendationApi";
import styles from "../../css/pages/admin/AdminRecommendationFormPage.module.css";

export default function AdminRecommendationFormPage() {
  const { recommendationId } = useParams();
  const navigate = useNavigate();
  const isEditMode = recommendationId !== undefined && recommendationId !== "";

  const [formData, setFormData] = useState({
    name: "",
    text: "",
  });
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isEditMode) return;

    const loadRecommendation = async () => {
      try {
        const recommendation = await getRecommendationById(recommendationId);
        setFormData({
          name: recommendation.name || "",
          text: recommendation.text || "",
        });
      } catch (err) {
        setError(err.response?.data?.message || "ההמלצה לא נמצאה");
      } finally {
        setIsLoading(false);
      }
    };
    loadRecommendation();
  }, [recommendationId, isEditMode]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = "יש להזין שם";
    }
    if (!formData.text.trim()) {
      errors.text = "יש להזין המלצה";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setIsSaving(true);
    setError(null);

    try {
      if (isEditMode) {
        await updateRecommendation(recommendationId, formData);
      } else {
        await addRecommendation(formData);
      }
      navigate("/admin/recommendations/list");
    } catch (err) {
      setError(err.response?.data?.message || "שגיאה בשמירת ההמלצה");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className={styles.loading}>טוען נתונים...</div>;
  }

  return (
    <div className={styles.container}>
      <h2>{isEditMode ? "עריכת המלצה" : "הוספת המלצה"}</h2>

      {error && <div className={styles.error}>{error}</div>}

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className={styles.formGroup}>
          <label htmlFor="name">שם פרטי</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="הכנס שם פרטי"
            required
          />
          {fieldErrors.name && <p className={styles.fieldError}>{fieldErrors.name}</p>}
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="text">המלצה</label>
          <textarea
            id="text"
            name="text"
            value={formData.text}
            onChange={handleInputChange}
            placeholder="הכנס את ההמלצה"
            rows={4}
            required
          />
          {fieldErrors.text && <p className={styles.fieldError}>{fieldErrors.text}</p>}
        </div>

        <div className={styles.buttonGroup}>
          <button type="submit" disabled={isSaving} className={styles.submitBtn}>
            {isSaving ? "שומר..." : isEditMode ? "עדכן" : "הוסף"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/recommendations/list")}
            className={styles.cancelBtn}
          >
            ביטול
          </button>
        </div>
      </form>
    </div>
  );
}
