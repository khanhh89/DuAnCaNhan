import { useEffect, useState } from "react";

/**
 * Trì hoãn cập nhật giá trị tìm kiếm sau khoảng thời gian `delayMs` (mặc định 3000ms = 3 giây)
 * kể từ lần nhập cuối cùng.
 */
export function useDebouncedValue<T>(value: T, delayMs = 3000): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
