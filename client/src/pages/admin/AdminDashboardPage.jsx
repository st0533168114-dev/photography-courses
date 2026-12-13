import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import { UsersIcon, OrdersIcon, CoursesIcon, MessagesIcon } from "../../components/admin/AdminIcons";
import { getUsersCount } from "../../api/userApi";
import { getOrdersCount } from "../../api/orderApi";
import { getContactMessagesCount } from "../../api/contactMessageApi";
import { getCourses } from "../../redux/slices/coursesSlice";
import styles from "../../css/pages/admin/AdminDashboardPage.module.css";

const quickActions = [
  { to: "/admin/courses/new/paid", label: "הוספת קורס בתשלום" },
  { to: "/admin/courses/new/free", label: "הוספת קורס חינמי" },
  { to: "/admin/categories/new", label: "הוספת קטגוריה" },
  { to: "/admin/sales/list", label: "הוספת מבצע" },
  { to: "/admin/siteImages/gallery", label: "הוספת תמונות לגלריה" },
  { to: "/admin/recommendations/new", label: "הוספת המלצה" },
  { to: "/admin/faq/new", label: "הוספת שאלה ותשובה" },
];

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const coursesList = useSelector((state) => state.courses.coursesList || []);
  const coursesListStatus = useSelector((state) => state.courses.listStatus);
  const coursesLoading = useSelector((state) => state.courses.isLoading);

  const [usersCount, setUsersCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [newContactMessagesCount, setNewContactMessagesCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [users, orders, newContactMessages] = await Promise.all([
          getUsersCount(),
          getOrdersCount(),
          getContactMessagesCount(),
        ]);
        setUsersCount(users);
        setOrdersCount(orders);
        setNewContactMessagesCount(newContactMessages);
      } catch (err) {
        setLoadError(err.response?.data?.message || "שגיאה בטעינת נתוני לוח הבקרה");
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboard();
  }, []);

  useEffect(() => {
    if (coursesListStatus === "idle") {
      dispatch(getCourses());
    }
  }, [dispatch, coursesListStatus]);

  const activeCoursesCount = coursesList.filter((course) => course.status === "available").length;

  const stats = [
    { key: "users", label: "מספר משתמשים", value: usersCount, loading: isLoading, Icon: UsersIcon, tone: styles.tonePrimary },
    { key: "orders", label: "סך רכישות", value: ordersCount, loading: isLoading, Icon: OrdersIcon, tone: styles.toneAccent },
    { key: "courses", label: "קורסים פעילים", value: activeCoursesCount, loading: coursesLoading, Icon: CoursesIcon, tone: styles.toneInfo },
    { key: "inquiries", label: "פניות חדשות", value: newContactMessagesCount, loading: isLoading, Icon: MessagesIcon, tone: styles.toneSuccess },
  ];

  return (
    <div className={styles.container}>
      <AdminPageHeader title="לוח בקרה" />

      {loadError && <p className={styles.error}>שגיאה: {loadError}</p>}

      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <div key={stat.key} className={styles.statCard}>
            <span className={`${styles.statIcon} ${stat.tone}`}>
              <stat.Icon />
            </span>
            <span className={styles.statLabel}>{stat.label}</span>
            <strong className={styles.statValue}>{stat.loading ? "..." : stat.value}</strong>
          </div>
        ))}
      </div>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>פעולות מהירות</h3>
        <div className={styles.actionsRow}>
          {quickActions.map((action) => (
            <Link key={action.to} className={styles.actionButton} to={action.to}>
              + {action.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
