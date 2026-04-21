// Fuente de ejercicios: free-exercise-db (yuhonas/free-exercise-db en GitHub).
// Catálogo estático, sin API key, con imágenes de 2 frames por ejercicio.
//
// Estrategia:
//   1) Cargamos el catálogo completo una vez por sesión y lo tenemos en memoria.
//   2) Cacheamos las coincidencias resueltas en localStorage (TTL 7 días) para
//      que la segunda visita pinte al instante.
//   3) Si todo falla, devolvemos null y la card muestra su fallback SVG.

const CATALOG_URL =
  import.meta.env.VITE_EXERCISE_CATALOG_URL ||
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const IMAGE_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

const CACHE_KEY = 'core-daily:exercises';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT = 9000;

let catalogPromise = null;

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* cuota llena — seguimos */
  }
}

function getFromCache(key) {
  const all = readCache();
  const entry = all[key];
  if (!entry || Date.now() - entry.timestamp > CACHE_TTL) return null;
  return entry.data;
}

function saveToCache(key, data) {
  const all = readCache();
  all[key] = { data, timestamp: Date.now() };
  writeCache(all);
}

async function fetchWithTimeout(url, ms = FETCH_TIMEOUT) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(t);
  }
}

async function loadCatalog() {
  if (!catalogPromise) {
    catalogPromise = (async () => {
      try {
        const res = await fetchWithTimeout(CATALOG_URL);
        if (!res.ok) throw new Error(`status ${res.status}`);
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch (err) {
        console.warn('[exerciseApi] no se pudo cargar el catálogo:', err?.message);
        catalogPromise = null;
        return [];
      }
    })();
  }
  return catalogPromise;
}

// Búsqueda "blanda": cada palabra del query debe aparecer en el nombre del ejercicio.
function scoreMatch(query, exercise) {
  const q = query.toLowerCase();
  const name = (exercise.name || '').toLowerCase();

  if (name === q) return 1000;
  if (name.startsWith(q)) return 500;

  const words = q.split(/\s+/).filter(Boolean);
  let score = 0;
  for (const w of words) {
    if (name.includes(w)) score += 50;
  }
  // Preferir ejercicios sin equipo (body only) — encaja con una rutina en casa.
  if ((exercise.equipment || '').toLowerCase() === 'body only') score += 10;
  // Un poco de bonus si apunta al abdomen.
  if ((exercise.primaryMuscles || []).includes('abdominals')) score += 15;
  return score;
}

function pickMatch(query, catalog) {
  let best = null;
  let bestScore = 0;
  for (const ex of catalog) {
    const s = scoreMatch(query, ex);
    if (s > bestScore) {
      best = ex;
      bestScore = s;
    }
  }
  return bestScore > 0 ? best : null;
}

function normalize(match) {
  if (!match) return null;
  const [first, second] = match.images || [];
  return {
    gifUrl: first ? IMAGE_BASE + first : null,
    altFrame: second ? IMAGE_BASE + second : null,
    instructions: match.instructions || [],
    target: (match.primaryMuscles || [])[0] || null,
    equipment: match.equipment || null,
    bodyPart: match.category || null,
    name: match.name || null,
  };
}

export async function fetchExerciseByQuery({ name }) {
  if (!name) return null;
  const key = name.toLowerCase().trim();

  const cached = getFromCache(key);
  if (cached) return cached;

  const catalog = await loadCatalog();
  if (catalog.length === 0) return null;

  const match = normalize(pickMatch(key, catalog));
  if (match) saveToCache(key, match);
  return match;
}
