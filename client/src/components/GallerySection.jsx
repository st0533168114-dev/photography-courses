import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getSiteImages } from "../redux/slices/siteImagesSlice";
import styles from "../css/components/GallerySection.module.css";

export default function GallerySection() {
  const dispatch = useDispatch();
  const siteImagesList = useSelector((state) => state.siteImages.siteImagesList || []);
  const siteImagesListStatus = useSelector((state) => state.siteImages.listStatus);

  const galleryImages = siteImagesList.filter((img) => img.section === "gallery");
  // הרשימה פעמיים ברצף, כדי שהאנימציה תחזור להתחלה בלי קפיצה
  const marqueeImages = [...galleryImages, ...galleryImages];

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

      <div className={styles.marquee}>
        <div className={styles.track} style={{ "--image-count": galleryImages.length }}>
          {marqueeImages.map((img, index) => (
            <figure key={`${img._id}-${index}`} className={styles.item}>
              <img src={img.imageUrl} alt={img.photographerName || "עבודת תלמידה"} className={styles.image} />
              {img.photographerName && (
                <figcaption className={styles.caption}>{img.photographerName}</figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>

      <Link to="/gallery" className={styles.allLink}>
        לכל הגלריה
      </Link>
    </section>
  );
}
