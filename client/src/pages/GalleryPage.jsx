import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import { getSiteImages, clearSiteImagesError } from "../redux/slices/siteImagesSlice";
import styles from "../css/pages/GalleryPage.module.css";

export default function GalleryPage() {
  const dispatch = useDispatch();
  const siteImagesList = useSelector((state) => state.siteImages.siteImagesList || []);
  const siteImagesListStatus = useSelector((state) => state.siteImages.listStatus);
  const [loadError, setLoadError] = useState(null);

  const galleryImages = siteImagesList.filter((img) => img.section === "gallery");
  const isLoading = siteImagesListStatus === "idle" || siteImagesListStatus === "loading";

  useEffect(() => {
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

  return (
    <>
      <Header />
      <main className={styles.main}>
        <h1 className={styles.heading}>הצצה לתוצרי התלמידות</h1>

        {isLoading && <p className={styles.status}>טוען נתונים...</p>}
        {loadError && <p className={styles.error}>שגיאה: {loadError}</p>}

        {!isLoading && !loadError && galleryImages.length === 0 && (
          <p className={styles.status}>עדיין אין תמונות בגלריה</p>
        )}

        {!isLoading && !loadError && galleryImages.length > 0 && (
          <div className={styles.grid}>
            {galleryImages.map((img) => (
              <figure key={img._id} className={styles.item}>
                <img src={img.imageUrl} alt={img.photographerName || "עבודת תלמידה"} className={styles.image} />
                {img.photographerName && (
                  <figcaption className={styles.caption}>{img.photographerName}</figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
