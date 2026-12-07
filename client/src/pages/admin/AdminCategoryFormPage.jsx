import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getCategories,
  addCategory,
  updateCategory,
} from "../../redux/slices/categoriesSlice";
import styles from "../../css/pages/admin/AdminCategoryFormPage.module.css";

export default function AdminCategoryFormPage() {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const categoriesList = useSelector((state) => state.categories.categoriesList || []);
  const isEditMode = categoryId !== undefined && categoryId !== "";

  const [formData, setFormData] = useState({
    categoryName: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // נדרש לכניסה ישירה לכתובת העריכה, שבה הסטור עדיין ריק
  useEffect(() => {
    if (isEditMode && categoriesList.length === 0) {
      dispatch(getCategories());
    }
  }, [dispatch, isEditMode]);

  // מילוי הטופס בעריכה - שליפה ידנית מתוך מערך הקטגוריות שב-state, בלי פנייה נוספת לשרת
  useEffect(() => {
    const category = categoriesList.find((c) => c._id === categoryId);
    if (!isEditMode || !category) return;

    setFormData({
      categoryName: category.categoryName || "",
    });
  }, [categoryId, categoriesList, isEditMode]);

  const isNotFound = isEditMode && categoriesList.length > 0 && !categoriesList.some((c) => c._id === categoryId);
  const displayError = isNotFound ? "הקטגוריה לא נמצאה" : error;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditMode) {
        await dispatch(updateCategory({ categoryId, categoryToUpdate: formData })).unwrap();
      } else {
        await dispatch(addCategory(formData)).unwrap();
      }
      navigate("/admin/categories/list");
    } catch (err) {
      setError(err || "שגיאה בשמירת הקטגוריה");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h2>{isEditMode ? "עריכת קטגוריה" : "הוספת קטגוריה"}</h2>

      {displayError && <div className={styles.error}>{displayError}</div>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="categoryName">שם קטגוריה</label>
          <input
            type="text"
            id="categoryName"
            name="categoryName"
            value={formData.categoryName}
            onChange={handleInputChange}
            placeholder="הכנס שם קטגוריה"
            required
          />
        </div>

        <div className={styles.buttonGroup}>
          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? "שומר..." : isEditMode ? "עדכן" : "הוסף"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/categories/list")}
            className={styles.cancelBtn}
          >
            ביטול
          </button>
        </div>
      </form>
    </div>
  );
}
