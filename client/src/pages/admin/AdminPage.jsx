import { Link, Outlet, useLocation } from "react-router-dom";

import Header from "../../layout/Header";
import Footer from "../../layout/Footer";
import {
  DashboardIcon,
  CategoriesIcon,
  CoursesIcon,
  SalesIcon,
  OrdersIcon,
  PaymentsIcon,
  UsersIcon,
  MessagesIcon,
  BannerIcon,
  GalleryIcon,
  RecommendationsIcon,
  FaqIcon,
} from "../../components/admin/AdminIcons";
import styles from "../../css/pages/admin/AdminPage.module.css";

const ADMIN_SECTION_GROUPS = [
  {
    items: [{ to: "/admin/dashboard", prefix: "/admin/dashboard", label: "לוח בקרה", Icon: DashboardIcon }],
  },
  {
    title: "קטלוג",
    items: [
      { to: "/admin/categories/list", prefix: "/admin/categories", label: "קטגוריות", Icon: CategoriesIcon },
      { to: "/admin/courses/list", prefix: "/admin/courses", label: "קורסים", Icon: CoursesIcon },
      { to: "/admin/sales/list", prefix: "/admin/sales", label: "מבצעים", Icon: SalesIcon },
    ],
  },
  {
    title: "מכירות",
    items: [
      { to: "/admin/orders/list", prefix: "/admin/orders", label: "רכישות", Icon: OrdersIcon },
      { to: "/admin/payments/list", prefix: "/admin/payments", label: "תשלומים", Icon: PaymentsIcon },
    ],
  },
  {
    title: "משתמשים ופניות",
    items: [
      { to: "/admin/users/list", prefix: "/admin/users", label: "משתמשים", Icon: UsersIcon },
      { to: "/admin/contactMessages/list", prefix: "/admin/contactMessages", label: "פניות", Icon: MessagesIcon },
    ],
  },
  {
    title: "תוכן האתר",
    items: [
      { to: "/admin/siteImages/hero", prefix: "/admin/siteImages/hero", label: "תמונות באנר", Icon: BannerIcon },
      { to: "/admin/siteImages/about", prefix: "/admin/siteImages/about", label: "תמונת אודות", Icon: BannerIcon },
      { to: "/admin/siteImages/gallery", prefix: "/admin/siteImages/gallery", label: "גלריית תלמידות", Icon: GalleryIcon },
      { to: "/admin/recommendations/list", prefix: "/admin/recommendations", label: "המלצות", Icon: RecommendationsIcon },
      { to: "/admin/faq/list", prefix: "/admin/faq", label: "שאלות ותשובות", Icon: FaqIcon },
    ],
  },
];

export default function AdminPage() {
  const { pathname } = useLocation();

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.layout}>
          <nav className={styles.sidebar}>
            {ADMIN_SECTION_GROUPS.map((group) => (
              <div key={group.items[0].to} className={styles.group}>
                {group.title && <span className={styles.groupTitle}>{group.title}</span>}
                {group.items.map((section) => {
                  const isActive = pathname.startsWith(section.prefix);

                  return (
                    <Link
                      key={section.to}
                      to={section.to}
                      className={isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink}
                    >
                      <section.Icon />
                      {section.label}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <div className={styles.content}>
            <Outlet />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
