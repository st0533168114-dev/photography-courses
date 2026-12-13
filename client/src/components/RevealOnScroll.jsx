import { useEffect, useRef, useState } from "react";
import styles from "../css/components/RevealOnScroll.module.css";

export default function RevealOnScroll(props) {
  const { children } = props;
  const [isVisible, setIsVisible] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "0px 0px -15% 0px" });
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} className={`${styles.wrapper} ${isVisible ? styles.visible : ""}`}>
      {children}
    </div>
  );
}
