import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ImageUploadButton from "../../components/ImageUploadButton";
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
  const categoriesListStatus = useSelector((state) => state.categories.listStatus);
  const isEditMode = categoryId !== undefined && categoryId !== "";

  const [formData, setFormData] = useState({
    categoryName: "",
    categoryImage: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadedCategoryId, setLoadedCategoryId] = useState(null);
  const [nameError, setNameError] = useState(null);

  // נדרש לכניסה ישירה לכתובת העריכה, שבה הסטור עדיין ריק
  useEffect(() => {
    if (isEditMode && categoriesListStatus === "idle") {
      dispatch(getCategories());
    }
  }, [dispatch, isEditMode, categoriesListStatus]);

  const category = isEditMode ? categoriesList.find((c) => c._id === categoryId) : undefined;
  // הטופס מתמלא בזמן הרינדור ולא ב-effect, ופעם אחת לכל קטגוריה כדי לא לדרוס את מה שהוקלד
  if (category && loadedCategoryId !== category._id) {
    setLoadedCategoryId(category._id);
    setFormData({
      categoryName: category.categoryName || "",
      categoryImage: category.categoryImage || "",
    });
  }

  const isNotFound = isEditMode && categoriesListStatus === "succeeded" && !category;
  const displayError = isNotFound ? "הקטגוריה לא נמצאה" : error;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = (url) => {
    setFormData((prev) => ({
      ...prev,
      categoryImage: url,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.categoryName.trim()) {
      setNameError("יש להזין שם קטגוריה");
      return;
    }
    setNameError(null);
    setLoading(true);
    setError(null);

    const categoryToSave = {
      categoryName: formData.categoryName,
      categoryImage: formData.categoryImage || undefined,
    };

    try {
      if (isEditMode) {
        await dispatch(updateCategory({ categoryId, categoryToUpdate: categoryToSave })).unwrap();
      } else {
        await dispatch(addCategory(categoryToSave)).unwrap();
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

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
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
          {nameError && <p className={styles.fieldError}>{nameError}</p>}
        </div>

        <div className={styles.formGroup}>
          <label>תמונת הקטגוריה</label>
          {formData.categoryImage && (
            <img src={formData.categoryImage} alt="תמונת הקטגוריה" className={styles.imagePreview} />
          )}
          <ImageUploadButton
            folder="photography-courses/categories"
            label={formData.categoryImage ? "החלפת תמונה" : "העלאת תמונה"}
            onUpload={handleImageUpload}
            onError={setError}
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
