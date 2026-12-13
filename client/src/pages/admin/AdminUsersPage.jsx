import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import DataTable from "../../components/DataTable";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import { ViewIcon, EditIcon } from "../../components/admin/AdminIcons";
import { getUsers, updateUser } from "../../api/userApi";
import styles from "../../css/pages/admin/AdminUsersPage.module.css";

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth.user);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const usersList = await getUsers();
        setUsers(usersList);
      } catch (err) {
        setLoadError(err.response?.data?.message || "שגיאה בטעינת המשתמשים");
      } finally {
        setIsLoading(false);
      }
    };
    loadUsers();
  }, []);

  // הסטטוס מתעדכן בטבלה לפני תשובת השרת כדי שהמתג יגיב מיד, ומוחזר לערך הקודם אם העדכון נכשל
  const handleToggleStatus = async (user) => {
    const previousStatus = user.status;
    const newStatus = previousStatus === "active" ? "inactive" : "active";
    setUsers((prevUsers) => prevUsers.map((u) => (u._id === user._id ? { ...u, status: newStatus } : u)));
    setActionError(null);
    try {
      await updateUser(user._id, { status: newStatus });
    } catch (err) {
      setUsers((prevUsers) => prevUsers.map((u) => (u._id === user._id ? { ...u, status: previousStatus } : u)));
      setActionError(err.response?.data?.message || "שגיאה בעדכון הסטטוס");
    }
  };

  const searchTerm = search.trim().toLowerCase();
  const displayedUsers = users.filter((user) =>
    [`${user.firstName} ${user.lastName}`, user.email, user.phoneNumber].some((value) =>
      value?.toLowerCase().includes(searchTerm)
    )
  );

  const columns = [
    {
      key: "firstName",
      label: "שם מלא",
      render: (value, row) => (
        <Link className={styles.nameLink} to={`/admin/users/${row._id}`} title="מעבר לעמוד ניהול המשתמש">
          {row.firstName} {row.lastName}
        </Link>
      ),
    },
    { key: "email", label: "אימייל" },
    { key: "phoneNumber", label: "טלפון" },
    { key: "role", label: "תפקיד", render: (value) => (value === "admin" ? "מנהל" : "משתמש") },
    {
      key: "status",
      label: "סטטוס",
      render: (value, row) => {
        const isActive = value === "active";
        const isSelf = authUser?._id === row._id;
        return (
          <div className={styles.statusCell}>
            <button
              type="button"
              className={`${styles.toggle} ${isActive ? styles.toggleOn : ""}`}
              onClick={() => handleToggleStatus(row)}
              disabled={isSelf}
              title={isSelf ? "לא ניתן לשנות את הסטטוס של החשבון שלך" : isActive ? "הפוך ללא פעיל" : "הפוך לפעיל"}
              aria-label="שינוי סטטוס"
            >
              <span className={styles.knob}></span>
            </button>
            <span className={isActive ? styles.activeText : styles.inactiveText}>
              {isActive ? "פעיל" : "לא פעיל"}
            </span>
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "פעולות",
      align: "center",
      render: (value, row) => (
        <div className={styles.actionsCell}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => navigate(`/admin/users/${row._id}`)}
            title="מעבר לעמוד ניהול המשתמש"
            aria-label="מעבר לעמוד ניהול המשתמש"
          >
            <ViewIcon />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => navigate(`/admin/users/${row._id}/edit`)}
            title="עריכת פרטים"
            aria-label="עריכת פרטים"
          >
            <EditIcon />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <AdminPageHeader title="ניהול משתמשים" />

      <input
        type="search"
        className={styles.searchInput}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="חיפוש לפי שם, אימייל או טלפון"
        aria-label="חיפוש משתמשים"
      />

      {actionError && <div className={styles.error}>{actionError}</div>}

      <DataTable
        columns={columns}
        rows={displayedUsers}
        loading={isLoading}
        error={loadError}
        emptyMessage={users.length === 0 ? "אין משתמשים" : "לא נמצאו תוצאות"}
      />
    </div>
  );
}
