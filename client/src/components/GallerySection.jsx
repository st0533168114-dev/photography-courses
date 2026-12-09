import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getSiteImages } from "../redux/slices/siteImagesSlice";
import styles from "../css/components/GallerySection.module.css";

const HOME_GALLERY_LIMIT = 6;

export default function GallerySection() {
  const dispatch = useDispatch();
  const siteImagesList = useSelector((state) => state.siteImages.siteImagesList || []);
  const siteImagesListStatus = useSelector((state) => state.siteImages.listStatus);

  const galleryImages = siteImagesList
    .filter((img) => img.section === "gallery")
    .slice(0, HOME_GALLERY_LIMIT);

  useEffect(() => {
    if (siteImagesListStatus === "idle") {
      dispatch(getSiteImages());
    }
  }, [dispatch, siteImagesListStatus]);

  if (galleryImages.length === 0) {
    return null;
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>הצצה לתוצרי התלמידות</h2>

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

      <Link to="/gallery" className={styles.allLink}>
        לכל הגלריה
      </Link>
    </section>
  );
}
