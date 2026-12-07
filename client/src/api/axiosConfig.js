import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// הטוקן מוצמד כאן במקום בכל קריאה בנפרד, כדי שקבצי ה-API לא יצטרכו להכיר את אחסון הטוקן
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// השרת שולח טוקן חדש בכותרת כשהישן עומד לפוג, וכך מי שפעיל באתר לא מנותק
api.interceptors.response.use(
  (response) => {
    const newToken = response.headers["x-token"];
    if (newToken) {
      localStorage.setItem("token", newToken);
    }
    return response;
  },
  (error) => {
    // רק בקשה שנשלח איתה טוקן: 401 של אורח (למשל הוספה לסל) מטופל בקומפוננטה עצמה
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      localStorage.removeItem("token");
      // אירוע ולא ניווט ישיר, כי כאן אין גישה ל-router ול-store
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);

export default api;
