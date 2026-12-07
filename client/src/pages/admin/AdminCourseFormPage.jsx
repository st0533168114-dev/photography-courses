import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ImageUploadButton from "../../components/ImageUploadButton";
import LessonsEditor from "../../components/admin/LessonsEditor";
import { getCourseLessons } from "../../api/coursesApi";
import { getCourses, addCourse, updateCourse } from "../../redux/slices/coursesSlice";
import { getCategories } from "../../redux/slices/categoriesSlice";
import styles from "../../css/pages/admin/AdminCourseFormPage.module.css";

export default function AdminCourseFormPage() {
  const { courseId, courseType } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.categories.categoriesList || []);
  const categoriesListStatus = useSelector((state) => state.categories.listStatus);
  const coursesList = useSelector((state) => state.courses.coursesList || []);
  const coursesListStatus = useSelector((state) => state.courses.listStatus);

const isEditMode = courseId !== undefined && courseId !== "";
  const isPaid = courseType === "paid";

  const [formData, setFormData] = useState({
    courseName: "",
    categoryId: "",
    price: "",
    courseImage: "",
    courseDescription: "",
    courseContent: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [contentInput, setContentInput] = useState("");
  const [lessons, setLessons] = useState([]);
  const [lessonsReady, setLessonsReady] = useState(false);
  const [lessonsError, setLessonsError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [loadedCourseId, setLoadedCourseId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  // הקטגוריות נדרשות לרשימת הבחירה בטופס
  useEffect(() => {
    if (categoriesListStatus === "idle") {
      dispatch(getCategories());
    }
  }, [dispatch, categoriesListStatus]);

  // נדרש לכניסה ישירה לכתובת העריכה, שבה הסטור עדיין ריק
  useEffect(() => {
    if (isEditMode && coursesListStatus === "idle") {
      dispatch(getCourses());
    }
  }, [dispatch, isEditMode, coursesListStatus]);

  // מילוי הטופס נעשה מתוך הרשימה שבסטור ולא בפנייה נפרדת לשרת עבור קורס בודד.
  // בזמן הרינדור ולא ב-effect, ופעם אחת לכל קורס כדי לא לדרוס את מה שהוקלד
  const course = isEditMode ? coursesList.find((c) => c._id === courseId) : undefined;
  if (course && loadedCourseId !== course._id) {
    setLoadedCourseId(course._id);
    setFormData({
      courseName: course.courseName || "",
      categoryId: course.categoryId || "",
      price: course.price || 0,
      courseImage: course.courseImage || "",
      courseDescription: course.courseDescription || "",
      courseContent: course.courseContent || [],
    });
  }

  // השמירה מחליפה את כל רשימת השיעורים, ולכן היא חסומה עד שהשיעורים הקיימים נטענו
  useEffect(() => {
    //מניעת ערבוב בין קורסים שונים אם עוברים בינהם במהלך הטעינה
    let isCurrent = true;

    const fetchLessons = async () => {
      setLessons([]);
      setLessonsError(null);
      setLessonsReady(!isEditMode);
      if (!isEditMode) return;

      try {
        const data = await getCourseLessons(courseId);
        if (!isCurrent) return;

        // קורס חינמי נטען גם כשה-token פג, אבל בלי הקישורים שנדרשים לשמירה
        if (data.lessons.some((lesson) => !lesson.videoUrl)) {
          setLessonsError("לא התקבלו הקישורים לסרטונים. יש להתחבר מחדש כמנהל");
          return;
        }
        setLessons(
          data.lessons.map(({ _id, title, videoUrl, duration }) => ({
            key: _id,
            _id,
            title,
            videoUrl,
            duration: duration || "",
          }))
        );
        setLessonsReady(true);
      } catch (err) {
        if (isCurrent) {
          setLessonsError(err.response?.data?.message || "טעינת השיעורים נכשלה");
        }
      }
    };

    fetchLessons();
    return () => {
      isCurrent = false;
    };
  }, [courseId, isEditMode, retryCount]);

  const isNotFound = isEditMode && coursesList.length > 0 && !course;
  const displayError = isNotFound ? "הקורס לא נמצא" : error;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = (url) => {
    setFormData((prev) => ({
      ...prev,
      courseImage: url,
    }));
  };

  const handleAddContent = () => {
    if (contentInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        courseContent: [...prev.courseContent, contentInput],
      }));
      setContentInput("");
    }
  };

  const handleRemoveContent = (index) => {
    setFormData((prev) => ({
      ...prev,
      courseContent: prev.courseContent.filter((_, i) => i !== index),
    }));
  };

  const validateCourse = () => {
    const errors = {};
    if (!formData.courseName.trim()) {
      errors.courseName = "יש להזין שם קורס";
    }
    if (!formData.categoryId) {
      errors.categoryId = "יש לבחור קטגוריה";
    }
    if (isPaid && (formData.price === "" || Number(formData.price) < 0)) {
      errors.price = "יש להזין מחיר תקין";
    }
    const lessonErrors = {};
    lessons.forEach((lesson) => {
      if (!lesson.title.trim()) {
        lessonErrors[lesson.key] = "יש להזין שם לשיעור";
      } else if (!lesson.videoUrl.trim().startsWith("https://")) {
        lessonErrors[lesson.key] = "הקישור לסרטון חייב להתחיל ב-https://";
      }
    });
    if (Object.keys(lessonErrors).length > 0) {
      errors.lessons = lessonErrors;
    }
    return errors;
  };

  // השדות הלא רלוונטיים לסוג הקורס נשלחים ריקים, כדי שמעבר מקורס בתשלום לחינמי ינקה אותם במסד
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateCourse();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const submitData = {
        courseName: formData.courseName,
        categoryId: formData.categoryId,
        price: isPaid ? Number(formData.price) : 0,
        courseImage: formData.courseImage || undefined,
        courseDescription: isPaid ? formData.courseDescription : "",
        courseContent: isPaid ? formData.courseContent : [],
        lessons: lessons.map(({ _id, title, videoUrl, duration }) => ({
          _id,
          title: title.trim(),
          videoUrl: videoUrl.trim(),
          duration: duration.trim(),
        })),
      };

      if (isEditMode) {
        await dispatch(updateCourse({ courseId, course: submitData })).unwrap();
      } else {
        await dispatch(addCourse(submitData)).unwrap();
      }

      navigate("/admin/courses/list");
    } catch (err) {
      setError(err || "שגיאה בשמירת הקורס");
    } finally {
      setLoading(false);
    }
  };

  // הצגת הטופס לפני שהרשימה הגיעה הייתה מרנדרת שדות ריקים ואז קופצת לערכים
  if (isEditMode && coursesListStatus !== "succeeded") {
    return <div className={styles.container}>טוען נתונים...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>
        <h2 className={styles.title}>
          {isEditMode ? "עריכת קורס" : "קורס חדש"} - {isPaid ? "בתשלום" : "חינמי"}
        </h2>

        {displayError && <div className={styles.error}>{displayError}</div>}

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.field}>
            <label>שם הקורס *</label>
            <input
              type="text"
              name="courseName"
              value={formData.courseName}
              onChange={handleInputChange}
              required
              placeholder="הכנס שם קורס"
            />
            {fieldErrors.courseName && <p className={styles.fieldError}>{fieldErrors.courseName}</p>}
          </div>

          <div className={styles.field}>
            <label>קטגוריה *</label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleInputChange}
              required
            >
              <option value="">בחר קטגוריה</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
            {fieldErrors.categoryId && <p className={styles.fieldError}>{fieldErrors.categoryId}</p>}
          </div>

          {isPaid && (
            <div className={styles.field}>
              <label>מחיר *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                placeholder="הכנס מחיר"
              />
              {fieldErrors.price && <p className={styles.fieldError}>{fieldErrors.price}</p>}
            </div>
          )}

          <div className={styles.field}>
            <label>תמונת הקורס</label>
            {formData.courseImage && (
              <img src={formData.courseImage} alt="תמונת הקורס" className={styles.imagePreview} />
            )}
            <ImageUploadButton
              folder="photography-courses/courses"
              label={formData.courseImage ? "החלפת תמונה" : "העלאת תמונה"}
              onUpload={handleImageUpload}
              onError={setError}
            />
          </div>

          {isPaid && (
            <>
              <div className={styles.field}>
                <label>תיאור הקורס</label>
                <textarea
                  name="courseDescription"
                  value={formData.courseDescription}
                  onChange={handleInputChange}
                  placeholder="תיאור הקורס"
                  rows="4"
                />
              </div>

              <div className={styles.field}>
                <label>תוכן הקורס</label>
                <div className={styles.contentInputGroup}>
                  <input
                    type="text"
                    value={contentInput}
                    onChange={(e) => setContentInput(e.target.value)}
                    placeholder="הוסף שיעור/נושא"
                    // preventDefault נדרש כי Enter בתוך טופס היה שולח את הטופס במקום להוסיף פריט
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddContent())}                  />
                  <button type="button" onClick={handleAddContent} className={styles.addContentBtn}>
                    הוסף
                  </button>
                </div>
                {formData.courseContent.length > 0 && (
                  <ul className={styles.contentList}>
                    {formData.courseContent.map((item, index) => (
                      <li key={index} className={styles.contentItem}>
                        {item}
                        <button
                          type="button"
                          onClick={() => handleRemoveContent(index)}
                          className={styles.removeBtn}
                        >
                          הסר
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          <section className={styles.lessonsSection}>
            <h3 className={styles.lessonsTitle}>שיעורים</h3>
            {lessonsReady && <LessonsEditor lessons={lessons} onChange={setLessons} errors={fieldErrors.lessons} />}
            {!lessonsReady && !lessonsError && <p>טוען נתונים...</p>}
            {lessonsError && (
              <div className={styles.error}>
                <p>שגיאה: {lessonsError}. אי אפשר לשמור עד שהשיעורים ייטענו.</p>
                <button
                  type="button"
                  className={styles.retryBtn}
                  onClick={() => setRetryCount((prev) => prev + 1)}
                >
                  נסו שוב
                </button>
              </div>
            )}
          </section>

          <div className={styles.actions}>
            <button type="submit" className={styles.submitBtn} disabled={loading || !lessonsReady}>
              {loading ? "שמור..." : "שמור"}
            </button>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={() => navigate("/admin/courses/list")}
            >
              ביטול
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
