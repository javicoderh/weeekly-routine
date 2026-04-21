// Timezone-safe day detection. Usamos la zona horaria local del dispositivo.

const DAY_KEYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

export function getCurrentDayKey(date = new Date()) {
  return DAY_KEYS[date.getDay()];
}

export function msUntilNextMidnight(date = new Date()) {
  const next = new Date(date);
  next.setHours(24, 0, 0, 0);
  return next.getTime() - date.getTime();
}

export function formatDate(date = new Date()) {
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}
