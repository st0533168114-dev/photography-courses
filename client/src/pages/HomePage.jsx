import Header from "../layout/Header";
import Footer from "../layout/Footer";
import WellcomeSection from "../components/WellcomeSection";
import HighlightsBar from "../components/HighlightsBar";
import CategoryGrid from "../components/CategoryGrid";
import GallerySection from "../components/GallerySection";
import FAQSection from "../components/FAQSection";
import ContactUsSection from "../components/ContactUsSection";
import StartLearningSection from "../components/StartLearningSection";
import styles from "../css/pages/HomePage.module.css";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <WellcomeSection />
        <HighlightsBar />

        <section className={styles.categoriesSection}>
          <CategoryGrid showAllCourses={false} />
        </section>

        <GallerySection />
        <FAQSection />
        <ContactUsSection />
        <StartLearningSection />
      </main>
      <Footer />
    </>
  );
}
