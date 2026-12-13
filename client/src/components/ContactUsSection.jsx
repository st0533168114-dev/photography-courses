import { useState, useEffect } from "react";
import { addContactMessage } from "../api/contactMessageApi";
import { EMAIL_PATTERN } from "../constants/userValidation";
import { CONTACT_NAME, CONTACT_PHONE, CONTACT_EMAIL } from "../constants/contact";
import styles from "../css/components/ContactUsSection.module.css";

const EMPTY_FORM = { firstName: "", lastName: "", phone: "", email: "", message: "" };

const validateContact = (formData) => {
  const errors = {};
  if (!formData.firstName.trim()) {
    errors.firstName = "יש להזין שם פרטי";
  }
  if (!formData.lastName.trim()) {
    errors.lastName = "יש להזין שם משפחה";
  }
  if (!formData.phone.trim()) {
    errors.phone = "יש להזין מספר טלפון";
  }
  if (!EMAIL_PATTERN.test(formData.email.trim())) {
    errors.email = "כתובת המייל אינה תקינה";
  }
  return errors;
};

export default function ContactUsSection() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSending, setIsSending] = useState(false);
  const [note, setNote] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), 3000);
    return () => clearTimeout(timer);
  }, [note]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevFormData) => ({ ...prevFormData, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateContact(formData);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    try {
      setIsSending(true);
      await addContactMessage(formData);
      setFormData(EMPTY_FORM);
      setNote({ text: "ההודעה נשלחה בהצלחה, נחזור אליך בהקדם", isError: false });
    } catch (err) {
      setNote({ text: err.response?.data?.message || "השליחה נכשלה, נסו שוב מאוחר יותר", isError: true });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={styles.section}>
      <h2 className={styles.heading}>צור קשר</h2>

      <p className={styles.info}>{CONTACT_NAME}</p>
      <p className={styles.info}>{CONTACT_PHONE}</p>
      <p className={styles.info}>{CONTACT_EMAIL}</p>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <input type="text" name="firstName" placeholder="שם פרטי" value={formData.firstName} onChange={handleChange} required />
        {fieldErrors.firstName && <p className={styles.fieldError}>{fieldErrors.firstName}</p>}
        <input type="text" name="lastName" placeholder="שם משפחה" value={formData.lastName} onChange={handleChange} required />
        {fieldErrors.lastName && <p className={styles.fieldError}>{fieldErrors.lastName}</p>}
        <input type="text" name="phone" placeholder="טלפון" value={formData.phone} onChange={handleChange} required />
        {fieldErrors.phone && <p className={styles.fieldError}>{fieldErrors.phone}</p>}
        <input type="email" name="email" placeholder="אימייל" value={formData.email} onChange={handleChange} required />
        {fieldErrors.email && <p className={styles.fieldError}>{fieldErrors.email}</p>}

        <textarea name="message" placeholder="הודעה" value={formData.message} onChange={handleChange}></textarea>
        <div className={styles.submitWrapper}>
          {note && (
            <span className={`${styles.bubble} ${note.isError ? styles.bubbleError : ""}`} role="status">
              {note.text}
            </span>
          )}
          <button className={styles.submitButton} type="submit" disabled={isSending}>
            {isSending ? "שולח..." : "שלח"}
          </button>
        </div>
      </form>
    </div>
  );
}
