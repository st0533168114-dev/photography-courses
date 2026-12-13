import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import DataTable from "../../components/DataTable";
import RevenueChart from "../../components/admin/RevenueChart";
import {
  UsersIcon,
  OrdersIcon,
  CoursesIcon,
  MessagesIcon,
  CategoriesIcon,
  SalesIcon,
  GalleryIcon,
  RecommendationsIcon,
  FaqIcon,
} from "../../components/admin/AdminIcons";
import { getUsersCount } from "../../api/userApi";
import { getMonthlyRevenue, getOrders, getOrdersCount } from "../../api/orderApi";
import { getContactMessagesCount } from "../../api/contactMessageApi";
import { getCourses } from "../../redux/slices/coursesSlice";
import { getOrderStatusLabel } from "../../constants/orderStatus";
import styles from "../../css/pages/admin/AdminDashboardPage.module.css";

const QUICK_ACTIONS = [
  { to: "/admin/courses/new/paid", label: "קורס בתשלום", Icon: CoursesIcon },
  { to: "/admin/courses/new/free", label: "קורס חינמי", Icon: CoursesIcon },
  { to: "/admin/categories/new", label: "קטגוריה", Icon: CategoriesIcon },
  { to: "/admin/sales/list", label: "מבצע", Icon: SalesIcon },
  { to: "/admin/siteImages/gallery", label: "תמונות לגלריה", Icon: GalleryIcon },
  { to: "/admin/recommendations/new", label: "המלצה", Icon: RecommendationsIcon },
  { to: "/admin/faq/new", label: "שאלה ותשובה", Icon: FaqIcon },
];

const RECENT_ORDERS_LIMIT = 5;

const RECENT_ORDERS_COLUMNS = [
  {
    key: "_id",
    label: "מס' רכישה",
    render: (value) => <Link to={`/admin/orders/${value}`}>#{value.slice(-6)}</Link>,
  },
  {
    key: "orderDate",
    label: "תאריך רכישה",
    render: (value) => new Date(value).toLocaleDateString("he-IL"),
  },
  {
    key: "userId",
    label: "שם המשתמש",
    render: (value) => (value ? `${value.firstName} ${value.lastName}` : "משתמש שנמחק"),
  },
  { key: "totalAmount", label: "סכום כולל", render: (value) => `₪${value}` },
  { key: "status", label: "סטטוס", render: (value) => getOrderStatusLabel(value) },
];

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const userFirstName = useSelector((state) => state.auth.user?.firstName);
  const coursesList = useSelector((state) => state.courses.coursesList || []);
  const coursesListStatus = useSelector((state) => state.courses.listStatus);
  const coursesLoading = useSelector((state) => state.courses.isLoading);

  const [usersCount, setUsersCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [newContactMessagesCount, setNewContactMessagesCount] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [users, orders, newContactMessages, revenueByMonth, latestOrders] = await Promise.all([
          getUsersCount(),
          getOrdersCount(),
          getContactMessagesCount(),
          getMonthlyRevenue(),
          // undefined במקום userId: רכישות של כל המשתמשים
          getOrders(undefined, RECENT_ORDERS_LIMIT),
        ]);
        setUsersCount(users);
        setOrdersCount(orders);
        setNewContactMessagesCount(newContactMessages);
        setMonthlyRevenue(revenueByMonth);
        setRecentOrders(latestOrders);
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
  const totalRevenue = monthlyRevenue.reduce((sum, item) => sum + item.total, 0);
  const todayLabel = new Date().toLocaleDateString("he-IL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const stats = [
    { to: "/admin/users/list", label: "מספר משתמשים", value: usersCount, loading: isLoading, Icon: UsersIcon, tone: styles.tonePrimary },
    { to: "/admin/orders/list", label: "סך רכישות", value: ordersCount, loading: isLoading, Icon: OrdersIcon, tone: styles.toneAccent },
    { to: "/admin/courses/list", label: "קורסים פעילים", value: activeCoursesCount, loading: coursesLoading, Icon: CoursesIcon, tone: styles.toneInfo },
    { to: "/admin/contactMessages/list", label: "פניות חדשות", value: newContactMessagesCount, loading: isLoading, Icon: MessagesIcon, tone: styles.toneSuccess },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <div>
          <h2 className={styles.heroTitle}>שלום {userFirstName}</h2>
          <p className={styles.heroDate}>{todayLabel}</p>
        </div>
        <Link className={styles.heroRevenue} to="/admin/payments/list">
          <span>סך ההכנסות</span>
          <strong className={styles.heroValue}>
            {isLoading ? "..." : `₪${totalRevenue.toLocaleString("he-IL")}`}
          </strong>
        </Link>
      </div>

      {loadError && <p className={styles.error}>שגיאה: {loadError}</p>}

      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <Link key={stat.to} className={`${styles.statCard} ${stat.tone}`} to={stat.to}>
            <span className={styles.statIcon}>
              <stat.Icon />
            </span>
            <span className={styles.statLabel}>{stat.label}</span>
            <strong className={styles.statValue}>{stat.loading ? "..." : stat.value}</strong>
          </Link>
        ))}
      </div>

      <section className={styles.panel}>
        <h3 className={styles.sectionTitle}>הכנסות בחצי השנה האחרונה</h3>
        {isLoading ? <p>טוען נתונים...</p> : <RevenueChart monthlyRevenue={monthlyRevenue} />}
      </section>

      <div className={styles.columns}>
        <section className={styles.panel}>
          <h3 className={styles.sectionTitle}>רכישות אחרונות</h3>
          <DataTable
            columns={RECENT_ORDERS_COLUMNS}
            rows={recentOrders}
            loading={isLoading}
            emptyMessage="אין רכישות"
          />
          <Link className={styles.allLink} to="/admin/orders/list">
            לכל הרכישות
          </Link>
        </section>

        <section className={styles.panel}>
          <h3 className={styles.sectionTitle}>הוספה מהירה</h3>
          <div className={styles.actionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <Link key={action.to} className={styles.actionTile} to={action.to}>
                <action.Icon />
                {action.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
