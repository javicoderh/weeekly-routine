import { useEffect, useState } from 'react';
import { getCurrentDayKey, msUntilNextMidnight } from '../utils/dateUtils';

// Devuelve la clave del día actual (ej: 'monday') y reprograma un timer
// que refresca automáticamente apenas pasa medianoche.
export function useCurrentDay() {
  const [dayKey, setDayKey] = useState(() => getCurrentDayKey());

  useEffect(() => {
    let timeoutId;

    function scheduleNext() {
      const ms = msUntilNextMidnight();
      timeoutId = window.setTimeout(() => {
        setDayKey(getCurrentDayKey());
        scheduleNext();
      }, ms + 50);
    }

    scheduleNext();

    // Re-evalúa al volver al tab (útil si el laptop estuvo suspendido).
    function onVisible() {
      if (document.visibilityState === 'visible') {
        setDayKey(getCurrentDayKey());
      }
    }
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return dayKey;
}
