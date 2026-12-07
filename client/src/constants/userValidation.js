export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^05\d{8}$/;
const MIN_PASSWORD_LENGTH = 8;

export const validateUser = (formData) => {
  const errors = {};
  if (!formData.firstName.trim()) {
    errors.firstName = "יש להזין שם פרטי";
  }
  if (!formData.lastName.trim()) {
    errors.lastName = "יש להזין שם משפחה";
  }
  if (!EMAIL_PATTERN.test(formData.email.trim())) {
    errors.email = "כתובת המייל אינה תקינה";
  }
  if (!PHONE_PATTERN.test(formData.phoneNumber.replace(/[\s-]/g, ""))) {
    errors.phoneNumber = "מספר הטלפון אינו תקין";
  }
  if ("password" in formData && formData.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = "הסיסמה חייבת להכיל לפחות 8 תווים";
  }
  return errors;
};

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "כתובת המייל אינה תקינה";
  }
  if (!password) {
    errors.password = "יש להזין סיסמה";
  }
  return errors;
};
