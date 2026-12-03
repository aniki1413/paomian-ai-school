import { useEffect, useRef } from "react";

/** 換畫面時把焦點移到標題，讀屏才會唸新的一頁。 */
export function useFocusHeading() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}
