import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSiteImages } from "../redux/slices/siteImagesSlice";
import styles from "../css/components/WellcomeSection.module.css";

export default function WellcomeSection() {
  const dispatch = useDispatch();
  const siteImagesList = useSelector((state) => state.siteImages.siteImagesList || []);
  const siteImagesListStatus = useSelector((state) => state.siteImages.listStatus);
  const [currentImage, setCurrentImage] = useState(0);

  const heroImages = siteImagesList
    .filter((img) => img.section === "hero")
    .sort((a, b) => a.order - b.order);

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

  const backgroundImage = heroImages[currentImage]?.imageUrl;

  return (
    <section
      className={styles.section}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
    >
      <div className={styles.overlay}>
        <h2 className={styles.title}>
          בואי להגשים את החלום שלך
          <br />
          עם קורס דיגיטלי לצילום
        </h2>
      </div>
    </section>
  );
}
