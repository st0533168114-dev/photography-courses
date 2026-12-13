import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import DataTable from "../../components/DataTable";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import { UsersIcon, OrdersIcon, CoursesIcon, MessagesIcon, RevenueIcon } from "../../components/admin/AdminIcons";
import { getUsersCount } from "../../api/userApi";
import { getOrders, getOrdersCount, getTotalRevenue } from "../../api/orderApi";
import { getContactMessagesCount } from "../../api/contactMessageApi";
import { getCourses } from "../../redux/slices/coursesSlice";
import { getOrderStatusLabel } from "../../constants/orderStatus";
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
  const coursesList = useSelector((state) => state.courses.coursesList || []);
  const coursesListStatus = useSelector((state) => state.courses.listStatus);
  const coursesLoading = useSelector((state) => state.courses.isLoading);

  const [usersCount, setUsersCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [newContactMessagesCount, setNewContactMessagesCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [users, orders, newContactMessages, revenue, latestOrders] = await Promise.all([
          getUsersCount(),
          getOrdersCount(),
          getContactMessagesCount(),
          getTotalRevenue(),
          // undefined במקום userId: רכישות של כל המשתמשים
          getOrders(undefined, RECENT_ORDERS_LIMIT),
        ]);
        setUsersCount(users);
        setOrdersCount(orders);
        setNewContactMessagesCount(newContactMessages);
        setTotalRevenue(revenue);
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

  const stats = [
    { to: "/admin/users/list", label: "מספר משתמשים", value: usersCount, loading: isLoading, Icon: UsersIcon, tone: styles.tonePrimary },
    { to: "/admin/orders/list", label: "סך רכישות", value: ordersCount, loading: isLoading, Icon: OrdersIcon, tone: styles.toneAccent },
    { to: "/admin/payments/list", label: "סך ההכנסות", value: `₪${totalRevenue.toLocaleString("he-IL")}`, loading: isLoading, Icon: RevenueIcon, tone: styles.toneSuccess },
    { to: "/admin/courses/list", label: "קורסים פעילים", value: activeCoursesCount, loading: coursesLoading, Icon: CoursesIcon, tone: styles.toneInfo },
    { to: "/admin/contactMessages/list", label: "פניות חדשות", value: newContactMessagesCount, loading: isLoading, Icon: MessagesIcon, tone: styles.toneSuccess },
  ];

  return (
    <div className={styles.container}>
      <AdminPageHeader title="לוח בקרה" />

      {loadError && <p className={styles.error}>שגיאה: {loadError}</p>}

      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <Link key={stat.to} className={styles.statCard} to={stat.to}>
            <span className={`${styles.statIcon} ${stat.tone}`}>
              <stat.Icon />
            </span>
            <span className={styles.statLabel}>{stat.label}</span>
            <strong className={styles.statValue}>{stat.loading ? "..." : stat.value}</strong>
          </Link>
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

      <section className={styles.section}>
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
    </div>
  );
}
