import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import DataTable from "../../components/DataTable";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import SaleForm from "../../components/admin/SaleForm";
import { getCourses, removeCoursesSale, clearCoursesError } from "../../redux/slices/coursesSlice";
import styles from "../../css/pages/admin/AdminSalesPage.module.css";

const isSaleActive = (course) => new Date(course.saleEndsAt) > new Date();

// תצוגה מקדימה בלבד. המחיר שנגבה מחושב בשרת (pricing.service)
const getPreviewPrice = (price, discountPercent) =>
  Math.round((price * (100 - discountPercent)) / 100);

export default function AdminSalesPage() {
  const dispatch = useDispatch();
  const courses = useSelector((state) => state.courses.coursesList || []);
  const coursesListStatus = useSelector((state) => state.courses.listStatus);
  const loading = useSelector((state) => state.courses.isLoading);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editedCourseId, setEditedCourseId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [pendingRemoveIds, setPendingRemoveIds] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    dispatch(clearCoursesError());
  }, [dispatch]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        if (coursesListStatus === "idle") {
          await dispatch(getCourses()).unwrap();
        }
      } catch (err) {
        setLoadError(err || "שגיאה בטעינת הקורסים");
      }
    };
    loadCourses();
  }, [dispatch, coursesListStatus]);

  const coursesWithSale = courses.filter((course) => course.discountPercent && course.saleEndsAt);
  const editedCourse = courses.find((course) => course._id === editedCourseId);
  const allSelected =
    coursesWithSale.length > 0 && coursesWithSale.every((course) => selectedIds.includes(course._id));

  const handleOpenAdd = () => {
    setEditedCourseId(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (courseId) => {
    setEditedCourseId(courseId);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditedCourseId(null);
  };

  const handleToggleSelected = (courseId) => {
    setSelectedIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleToggleAll = () => {
    setSelectedIds(allSelected ? [] : coursesWithSale.map((course) => course._id));
  };

  const handleRequestRemove = (courseId) => {
    setPendingRemoveIds([courseId]);
  };

  const handleConfirmRemove = async () => {
    const courseIds = pendingRemoveIds;
    setPendingRemoveIds(null);
    setActionError(null);
    try {
      await dispatch(removeCoursesSale(courseIds)).unwrap();
      setSelectedIds((prev) => prev.filter((id) => !courseIds.includes(id)));
    } catch (err) {
      setActionError(err || "ביטול המבצע נכשל");
    }
  };

  const columns = [
    {
      key: "select",
      label: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={handleToggleAll}
          aria-label="בחירת כל הקורסים"
        />
      ),
      render: (value, row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row._id)}
          onChange={() => handleToggleSelected(row._id)}
          aria-label={`בחירת ${row.courseName}`}
        />
      ),
    },
    { key: "courseName", label: "שם הקורס" },
    { key: "price", label: "מחיר רגיל", render: (value) => `₪${value}` },
    { key: "discountPercent", label: "הנחה", render: (value) => `${value}%` },
    {
      key: "currentPrice",
      label: "מחיר אחרי הנחה",
      render: (value, row) => `₪${getPreviewPrice(row.price, row.discountPercent)}`,
    },
    {
      key: "saleEndsAt",
      label: "בתוקף עד",
      render: (value) => new Date(value).toLocaleDateString("he-IL"),
    },
    {
      key: "saleStatus",
      label: "סטטוס",
      render: (value, row) =>
        isSaleActive(row) ? (
          <span className={styles.active}>פעיל</span>
        ) : (
          <span className={styles.expired}>פג</span>
        ),
    },
  ];

  return (
    <div className={styles.container}>
      <AdminPageHeader title="ניהול מבצעים" />

      {!isFormOpen && (
        <button type="button" className={styles.addBtn} onClick={handleOpenAdd}>
          + הוספת מבצע
        </button>
      )}

      {isFormOpen && (
        <SaleForm
          key={editedCourseId || "new"}
          courses={courses}
          editedCourse={editedCourse}
          onClose={handleCloseForm}
        />
      )}

      {coursesWithSale.length > 0 && (
        <button
          type="button"
          className={styles.cancelSelectedBtn}
          disabled={selectedIds.length === 0}
          onClick={() => setPendingRemoveIds(selectedIds)}
        >
          ביטול מבצע לקורסים שנבחרו
          {selectedIds.length > 0 && ` (${selectedIds.length})`}
        </button>
      )}

      {actionError && <div className={styles.error}>{actionError}</div>}

      <DataTable
        columns={columns}
        rows={coursesWithSale}
        loading={loading && courses.length === 0}
        error={loadError}
        emptyMessage="אין קורסים במבצע"
        onEdit={handleOpenEdit}
        onDelete={handleRequestRemove}
      />

      <ConfirmDialog
        open={pendingRemoveIds !== null}
        title="ביטול מבצע"
        message={
          pendingRemoveIds?.length > 1
            ? `${pendingRemoveIds.length} הקורסים יחזרו למחירם הרגיל.`
            : "הקורס יחזור למחירו הרגיל."
        }
        confirmLabel="בטל מבצע"
        cancelLabel="חזרה"
        onConfirm={handleConfirmRemove}
        onCancel={() => setPendingRemoveIds(null)}
        isDangerous
      />
    </div>
  );
}
