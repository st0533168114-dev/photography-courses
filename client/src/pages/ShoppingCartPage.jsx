import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "../layout/Header";
import Footer from "../layout/Footer";
import CourseCartItem from "../components/CourseCartItem";
import PurchaseButton from "../components/PurchaseButton";
import { getCart } from "../redux/slices/shoppingCartSlice";
import styles from "../css/pages/ShoppingCartPage.module.css";

export default function ShoppingCartPage() {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.shoppingCart.cart);
  const isLoading = useSelector((state) => state.shoppingCart.isLoading);
  useEffect(() => {
    dispatch(getCart());
  }, [dispatch]);

  const courseList = cart?.courseList || [];
  const subtotal = cart?.subtotal || 0;
  const totalSavings = cart?.totalSavings || 0;
  const hasUnavailable = courseList.some((course) => course.isAvailable === false);

  // מסך הטעינה מוגבל לטעינה ראשונית - אחרת כל הוספה או מחיקה הייתה מעלימה את העגלה
  if (isLoading && courseList.length === 0) {
    return (
      <>
        <Header />
        <main className={styles.main}>
          <p className={styles.emptyState}>טוען את עגלת הקניות...</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className={styles.main}>
        <section className={styles.card}>
          <div className={styles.header}>
            <h1 className={styles.title}>עגלת הקניות שלי</h1>
          </div>

          {courseList.length === 0 ? (
            <div className={styles.emptyState}>
              <p>עגלת הקניות שלך ריקה. זה הזמן להוסיף קורסים!</p>
            </div>
          ) : (
            <div className={styles.content}>
              <div className={styles.itemsList}>
                {courseList.map((course) => (
                  <CourseCartItem key={course.courseId} course={course} />
                ))}
              </div>

              <aside className={styles.summary}>
                <h3 className={styles.total}>לתשלום: {subtotal} ₪</h3>
                {totalSavings > 0 && (
                  <p className={styles.savings}>חסכת בסך הכול {totalSavings} ₪</p>
                )}
                <PurchaseButton disabled={hasUnavailable} />
                {hasUnavailable && (
                  <p className={styles.blockedNote}>
                    יש בעגלה קורסים שאינם זמינים לרכישה. יש להסיר אותם כדי להמשיך.
                  </p>
                )}
              </aside>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
