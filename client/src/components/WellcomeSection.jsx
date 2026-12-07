import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getHomeImages } from "../redux/slices/homeImagesSlice";
import styles from "../css/components/WellcomeSection.module.css";

export default function WellcomeSection() {
  const dispatch = useDispatch();
  const homeImagesList = useSelector((state) => state.homeImages.homeImagesList || []);
  const homeImagesListStatus = useSelector((state) => state.homeImages.listStatus);
  const [currentImage, setCurrentImage] = useState(0);

  const heroImages = homeImagesList
    .filter((img) => img.section === "hero")
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    if (homeImagesListStatus === "idle") {
      dispatch(getHomeImages());
    }
  }, [dispatch, homeImagesListStatus]);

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
