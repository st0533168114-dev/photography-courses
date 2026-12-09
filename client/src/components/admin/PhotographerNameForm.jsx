import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { updateSiteImage } from "../../redux/slices/siteImagesSlice";
import styles from "../../css/components/admin/PhotographerNameForm.module.css";

export default function PhotographerNameForm(props) {
  const { image } = props;
  const dispatch = useDispatch();
  const [photographerName, setPhotographerName] = useState(image.photographerName);
  // סטייט מקומי ולא מהסטור, כדי שרק הכרטיס שנשמר יינעל ולא כל הגלריה
  const [isSaving, setIsSaving] = useState(false);
  const [note, setNote] = useState(null);

  useEffect(() => {
    if (!note) {
      return;
    }
    const timer = setTimeout(() => setNote(null), 2500);
    return () => clearTimeout(timer);
  }, [note]);

  const isChanged = photographerName.trim() !== image.photographerName;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isChanged) {
      return;
    }
    setIsSaving(true);
    try {
      await dispatch(
        updateSiteImage({
          siteImageId: image._id,
          siteImageToUpdate: { photographerName: photographerName.trim() },
        })
      ).unwrap();
      setNote({ text: "נשמר ✓", isError: false });
    } catch (err) {
      setNote({ text: err || "שמירת השם נכשלה", isError: true });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {note && (
        <span className={`${styles.bubble} ${note.isError ? styles.bubbleError : ""}`}>
          {note.text}
        </span>
      )}
      <input
        type="text"
        className={styles.input}
        placeholder="שם הצלמת"
        aria-label="שם הצלמת"
        value={photographerName}
        onChange={(e) => setPhotographerName(e.target.value)}
      />
      <button type="submit" className={styles.button} disabled={isSaving || !isChanged}>
        {isSaving ? "שומר..." : "שמירה"}
      </button>
    </form>
  );
}
