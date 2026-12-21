import { useEffect, useState } from "react";
import { dayKey } from "../lib/dates";

// Día actual ("YYYY-MM-DD"). Se actualiza si la app sigue abierta al cambiar de día
// o al volver a ella desde segundo plano.
export function useToday() {
  const [today, setToday] = useState(dayKey());
  useEffect(() => {
    const refresh = () => setToday(dayKey());
    const id = setInterval(refresh, 60 * 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  return today;
}
