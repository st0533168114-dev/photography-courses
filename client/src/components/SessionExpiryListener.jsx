import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../redux/slices/authSlice";

export default function SessionExpiryListener() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);

  useEffect(() => {
    // בבדיקת הטוקן בטעינת האתר המשתמש עוד לא מחובר, ואז אין לאן להעביר אותו
    if (!isLoggedIn) {
      return;
    }
    const handleExpired = () => {
      dispatch(logoutUser());
      navigate("/login", {
        replace: true,
        state: {
          from: window.location.pathname + window.location.search,
          message: "פג תוקף החיבור, יש להתחבר מחדש",
        },
      });
    };
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, [isLoggedIn, dispatch, navigate]);

  return null;
}
