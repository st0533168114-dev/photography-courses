import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getSiteImages } from "../redux/slices/siteImagesSlice";
import styles from "../css/components/WellcomeSection.module.css";

export default function WellcomeSection() {
  const dispatch = useDispatch();
  const siteImagesList = useSelector((state) => state.siteImages.siteImagesList || []);
  const siteImagesListStatus = useSelector((state) => state.siteImages.listStatus);
  const [currentImage, setCurrentImage] = useState(0);

  const heroImages = siteImagesList.filter((img) => img.section === "hero");

  useEffect(() => {
    if (siteImagesListStatus === "idle") {
      dispatch(getSiteImages());
    }
  }, [dispatch, siteImagesListStatus]);

  useEffect(() => {
    if (heroImages.length < 2) {
      return;
    }
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [heroImages.length]);

  return (
    <section className={styles.section}>
      {heroImages.map((img, index) => (
        <img
          key={img._id}
          src={img.imageUrl}
          alt=""
          className={`${styles.slide} ${index === currentImage ? styles.active : ""}`}
        />
      ))}

      <div className={styles.overlay}>
        <div className={styles.content}>
          <h2 className={styles.title}>
            בואי להגשים את החלום שלך
            <br />
            עם קורס דיגיטלי לצילום
          </h2>
          <p className={styles.quote}>
            המטרה שלי פשוטה: שתהפכי את הצילום שלך ל'וואו'.
            <span className={styles.signature}>מירלה כהן</span>
          </p>
          <Link to="/about" className={styles.aboutLink}>
            עוד עליי
          </Link>
        </div>
      </div>
    </section>
  );
}
