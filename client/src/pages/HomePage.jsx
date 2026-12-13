import Header from "../layout/Header";
import Footer from "../layout/Footer";
import WellcomeSection from "../components/WellcomeSection";
import HighlightsBar from "../components/HighlightsBar";
import CategoryGrid from "../components/CategoryGrid";
import GallerySection from "../components/GallerySection";
import RecommendationsSection from "../components/RecommendationsSection";
import FAQSection from "../components/FAQSection";
import ContactUsSection from "../components/ContactUsSection";
import StartLearningSection from "../components/StartLearningSection";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../css/pages/HomePage.module.css";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <WellcomeSection />
        <HighlightsBar />

        <RevealOnScroll>
          <section className={styles.categoriesSection}>
            <h2 className={styles.categoriesHeading}>הקורסים שלנו</h2>
            <CategoryGrid showAllCourses={false} />
          </section>
        </RevealOnScroll>

        <RevealOnScroll>
          <GallerySection />
        </RevealOnScroll>
        <RevealOnScroll>
          <div className={styles.subtleSection}>
            <RecommendationsSection />
          </div>
        </RevealOnScroll>
        <RevealOnScroll>
          <div className={styles.whiteSection}>
            <FAQSection />
          </div>
        </RevealOnScroll>
        <RevealOnScroll>
          <div className={styles.subtleSection}>
            <ContactUsSection />
          </div>
        </RevealOnScroll>
        <RevealOnScroll>
          <StartLearningSection />
        </RevealOnScroll>
      </main>
      <Footer />
    </>
  );
}
