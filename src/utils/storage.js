// Wrapper mínimo sobre localStorage para historial y progreso de sesiones.

const SESSION_KEY = 'core-daily:session-progress';

function todayStamp(date = new Date()) {
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
}

export function loadTodayProgress() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (parsed.date !== todayStamp()) return new Set();
    return new Set(parsed.completed ?? []);
  } catch {
    return new Set();
  }
}

export function saveTodayProgress(completedSet) {
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        date: todayStamp(),
        completed: Array.from(completedSet),
      }),
    );
  } catch {
    // localStorage puede estar lleno o bloqueado — seguimos sin romper.
  }
}
