import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ImageUploadButton from "../../components/ImageUploadButton";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import PhotographerNameForm from "../../components/admin/PhotographerNameForm";
import {
  getSiteImages,
  addSiteImage,
  deleteSiteImage,
  clearSiteImagesError,
} from "../../redux/slices/siteImagesSlice";
import styles from "../../css/pages/admin/AdminSiteImagesPage.module.css";

// אותו עמוד משמש את כל סוגי התמונות, והנתיב קובע איזה מהם מוצג
const SECTION_TITLES = {
  hero: "ניהול תמונות באנר",
  gallery: "ניהול גלריית תלמידות",
  about: "ניהול תמונת אודות",
};

export default function AdminSiteImagesPage() {
  const { section } = useParams();
  const dispatch = useDispatch();
  const siteImagesList = useSelector((state) => state.siteImages.siteImagesList || []);
  const siteImagesListStatus = useSelector((state) => state.siteImages.listStatus);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState(null);
  // שגיאת שליפה מקומית ולא מהסטור - רק כישלון בטעינה מצדיק להחליף את הגריד בהודעת שגיאה
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const sectionImages = siteImagesList.filter((img) => img.section === section);
  const isSingleImage = section === "about";

  useEffect(() => {
    // שגיאה ממוטציה שנכשלה נשארת בסטור הגלובלי ולא מתנקה לבד
    dispatch(clearSiteImagesError());
  }, [dispatch]);

  useEffect(() => {
    const loadSiteImages = async () => {
      try {
        if (siteImagesListStatus === "idle") {
          await dispatch(getSiteImages()).unwrap();
        }
      } catch (err) {
        setLoadError(err || "שגיאה בטעינת התמונות");
      }
    };
    loadSiteImages();
  }, [dispatch, siteImagesListStatus]);

  if (siteImagesListStatus === "idle" || siteImagesListStatus === "loading") {
    return <p className={styles.status}>טוען נתונים...</p>;
  }

  if (!SECTION_TITLES[section]) {
    return <p className={styles.status}>הדף לא נמצא</p>;
  }

  if (loadError) {
    return <p className={styles.error}>שגיאה: {loadError}</p>;
  }

  const handleUpload = async (imageUrl) => {
    try {
      await dispatch(addSiteImage({ imageUrl, section })).unwrap();
    } catch (err) {
      setActionError(err || "שגיאה בהוספת התמונה");
    }
  };

  const handleDeleteClick = (imageId) => {
    setActionError(null);
    setSelectedImageId(imageId);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await dispatch(deleteSiteImage(selectedImageId)).unwrap();
    } catch (err) {
      setActionError(err || "שגיאה במחיקת התמונה");
    } finally {
      setDialogOpen(false);
      setSelectedImageId(null);
    }
  };

  return (
    <div className={styles.container}>
      <AdminPageHeader title={SECTION_TITLES[section]} />

      <div className={styles.toolbar}>
        {isSingleImage && sectionImages.length > 0 ? (
          <p className={styles.status}>כדי להחליף את התמונה, מוחקים אותה ומעלים חדשה.</p>
        ) : (
          <ImageUploadButton
            folder="photography-courses/site"
            multiple={!isSingleImage}
            label={isSingleImage ? "העלאת תמונה" : "הוספת תמונות"}
            onUpload={handleUpload}
            onError={setActionError}
          />
        )}
      </div>

      {actionError && <div className={styles.error}>{actionError}</div>}

      {sectionImages.length === 0 ? (
        <p className={styles.status}>אין תמונות</p>
      ) : (
        <ul className={styles.grid}>
          {sectionImages.map((img) => (
            <li key={img._id} className={styles.card}>
              <img src={img.imageUrl} alt={img.photographerName || ""} className={styles.thumbnail} />

              {section === "gallery" && <PhotographerNameForm image={img} />}

              <button
                type="button"
                className={styles.deleteButton}
                onClick={() => handleDeleteClick(img._id)}
              >
                מחיקה
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={dialogOpen}
        title="מחיקת תמונה"
        message="האם בטוח שברצונך למחוק את התמונה?"
        confirmLabel="מחק"
        cancelLabel="ביטול"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDialogOpen(false)}
        isDangerous={true}
      />
    </div>
  );
}
