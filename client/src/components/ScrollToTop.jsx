import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // BrowserRouter לא מאפס גלילה במעבר בין דפים
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
