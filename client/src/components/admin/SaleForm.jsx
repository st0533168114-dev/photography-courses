import { useState } from "react";
import { useDispatch } from "react-redux";
import { setCoursesSale } from "../../redux/slices/coursesSlice";
import styles from "../../css/components/admin/SaleForm.module.css";

// פורמט sv נותן yyyy-mm-dd בשעון מקומי, כפי ש-input מסוג date דורש
const toDateInputValue = (date) => new Date(date).toLocaleDateString("sv");

// תצוגה מקדימה בלבד. המחיר שנגבה מחושב בשרת (pricing.service)
const getPreviewPrice = (price, discountPercent) =>
  Math.round((price * (100 - discountPercent)) / 100);

export default function SaleForm(props) {
  const { courses, editedCourse, onClose } = props;
  const dispatch = useDispatch();

  const [courseIds, setCourseIds] = useState(editedCourse ? [editedCourse._id] : []);
  const [discountPercent, setDiscountPercent] = useState(
    editedCourse ? String(editedCourse.discountPercent) : ""
  );
  const [endDate, setEndDate] = useState(
    editedCourse ? toDateInputValue(editedCourse.saleEndsAt) : ""
  );
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const selectableCourses = courses.filter(
    (course) => course.price > 0 && course.status === "available" && !course.discountPercent
  );
  const selectedCourses = courses.filter((course) => courseIds.includes(course._id));
  const allSelected =
    selectableCourses.length > 0 &&
    selectableCourses.every((course) => courseIds.includes(course._id));
  const percent = Number(discountPercent);
  const hasValidPercent = Number.isInteger(percent) && percent >= 1 && percent <= 99;

  const handleToggleCourse = (courseId) => {
    setCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleToggleAll = () => {
    setCourseIds(allSelected ? [] : selectableCourses.map((course) => course._id));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (courseIds.length === 0) {
      return setFormError("יש לבחור לפחות קורס אחד");
    }
    if (!hasValidPercent) {
      return setFormError("אחוז ההנחה חייב להיות מספר שלם בין 1 ל-99");
    }
    if (!endDate) {
      return setFormError("יש לבחור תאריך סיום");
    }
    setIsSaving(true);
    setFormError(null);
    try {
      // המבצע נגמר בסוף היום שנבחר, ולא בחצותו
      const saleEndsAt = new Date(`${endDate}T23:59:59`).toISOString();
      await dispatch(setCoursesSale({ courseIds, discountPercent: percent, saleEndsAt })).unwrap();
      onClose();
    } catch (err) {
      setFormError(err || "שמירת המבצע נכשלה");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSave}>
      {editedCourse ? (
        <p className={styles.editedCourse}>{editedCourse.courseName}</p>
      ) : (
        <fieldset className={styles.coursesPicker}>
          <legend>
            קורסים (אפשר לבחור כמה)
            {selectableCourses.length > 0 && (
              <label className={styles.selectAll}>
                <input type="checkbox" checked={allSelected} onChange={handleToggleAll} />
                בחירת הכול
              </label>
            )}
          </legend>
          {selectableCourses.length === 0 && <p>אין קורסים זמינים להוספת מבצע</p>}
          {selectableCourses.map((course) => (
            <label key={course._id} className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={courseIds.includes(course._id)}
                onChange={() => handleToggleCourse(course._id)}
              />
              {course.courseName} (₪{course.price})
            </label>
          ))}
        </fieldset>
      )}
      <label className={styles.field}>
        אחוז הנחה
        <input
          type="number"
          min="1"
          max="99"
          value={discountPercent}
          onChange={(e) => setDiscountPercent(e.target.value)}
        />
      </label>
      <label className={styles.field}>
        בתוקף עד
        <input
          type="date"
          min={toDateInputValue(new Date())}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </label>

      {hasValidPercent && selectedCourses.length > 0 && (
        <ul className={styles.preview}>
          {selectedCourses.map((course) => (
            <li key={course._id}>
              {course.courseName}: <strong>₪{getPreviewPrice(course.price, percent)}</strong> במקום ₪
              {course.price}
            </li>
          ))}
        </ul>
      )}
      {formError && <div className={styles.error}>{formError}</div>}

      <div className={styles.formActions}>
        <button type="submit" className={styles.saveBtn} disabled={isSaving}>
          {isSaving ? "שומר..." : "שמירה"}
        </button>
        <button type="button" className={styles.cancelBtn} onClick={onClose}>
          ביטול
        </button>
      </div>
    </form>
  );
}
