import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import { getSiteImages } from "../redux/slices/siteImagesSlice";
import styles from "../css/pages/AboutPage.module.css";

const ABOUT_TEXT = `איך אגדיר את עצמי בכמה מילים?
קצת קשה
כי אני אמא לשמונה מתוקים בלעה"ר
אשתו של בעלי
בתם של הורי
גרה בחיפה
כן ליד הים

אה...
וגם צלמת
כנראה לכן אתם פה
אז טוב שבאתם!
כי אני ממש אוהבת אורחים
וגם לצלם
אין כמו לצלם ילדים שובבים
מתוקים או עקשנים
ולראות את הזיק בעיניים
דרך התמונה
ואת האושר של ההורים
שסוף סוף יש להם במה להתגאות

ואם אתם עצמאיים
שאוהבים לעשות הכל לבד
מעולה!
תמצאו כאן המון דרכים
להפוך את הצילום שלכם ל'וואו'
יאללה, מתחילים?`;

export default function AboutPage() {
  const dispatch = useDispatch();
  const siteImagesList = useSelector((state) => state.siteImages.siteImagesList || []);
  const siteImagesListStatus = useSelector((state) => state.siteImages.listStatus);

  const aboutImage = siteImagesList.find((img) => img.section === "about");

  useEffect(() => {
    if (siteImagesListStatus === "idle") {
      dispatch(getSiteImages());
    }
  }, [dispatch, siteImagesListStatus]);

  return (
    <>
      <Header></Header>
      <main className={styles.main}>
        {aboutImage && <img src={aboutImage.imageUrl} alt="" className={styles.background} />}
        <div className={styles.content}>
          <h1 className={styles.title}>נעים להכיר!</h1>
          <div className={styles.box}>
            <strong>כאן מירלה כהן</strong>
            <p className={styles.text}>{ABOUT_TEXT}</p>
          </div>
        </div>
      </main>
      <Footer></Footer>
    </>
  );
}
