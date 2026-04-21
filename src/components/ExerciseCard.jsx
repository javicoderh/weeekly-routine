import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Timer } from 'lucide-react';
import { useExerciseImage } from '../hooks/useExerciseImages';
import './ExerciseCard.css';

/**
 * @param {{
 *   exercise: object,
 *   accent: string,
 *   index: number,
 *   completed: boolean,
 *   onToggleComplete: () => void,
 *   onOpenDetail: () => void,
 * }} props
 */
export function ExerciseCard({
  exercise,
  accent,
  index,
  completed,
  onToggleComplete,
  onOpenDetail,
}) {
  const { loading, data } = useExerciseImage(exercise.apiQuery);
  const frame = useFrameCycler(data?.gifUrl, data?.altFrame);

  const statLine = exercise.reps
    ? `${exercise.sets} × ${exercise.reps}`
    : `${exercise.sets} × ${exercise.duration}s`;

  return (
    <motion.article
      className={`exercise-card ${completed ? 'is-completed' : ''}`}
      style={{ '--day-accent': accent }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -2 }}
    >
      <button
        type="button"
        className="exercise-card__gif"
        onClick={onOpenDetail}
        aria-label={`Ver detalle de ${exercise.name}`}
      >
        {loading ? (
          <Skeleton />
        ) : frame ? (
          <img src={frame} alt={exercise.name} loading="lazy" />
        ) : (
          <FallbackIllustration name={exercise.name} />
        )}
      </button>

      <div className="exercise-card__info">
        <div className="exercise-card__header">
          <span className="exercise-card__index">
            {String(index + 1).padStart(2, '0')}
          </span>
          <button
            type="button"
            className={`exercise-card__check ${completed ? 'is-on' : ''}`}
            onClick={onToggleComplete}
            aria-pressed={completed}
            aria-label={
              completed ? 'Marcar como no hecho' : 'Marcar como completado'
            }
          >
            <Check size={14} strokeWidth={3} />
          </button>
        </div>

        <h3 className="exercise-card__name">{exercise.name}</h3>

        <div className="exercise-card__stats">
          <span className="exercise-card__stat-line">{statLine}</span>
          {exercise.rest > 0 && (
            <span className="exercise-card__rest">
              <Timer size={12} strokeWidth={2.5} />
              descanso {exercise.rest}s
            </span>
          )}
        </div>

        <p className="exercise-card__tip">{exercise.tip}</p>
      </div>
    </motion.article>
  );
}

// Alterna entre dos frames cada 900ms para simular animación tipo GIF.
function useFrameCycler(a, b) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!a || !b) return;
    const id = window.setInterval(() => setIdx((n) => (n + 1) % 2), 900);
    return () => window.clearInterval(id);
  }, [a, b]);
  if (!a) return null;
  if (!b) return a;
  return idx === 0 ? a : b;
}

function Skeleton() {
  return <div className="exercise-card__skeleton" aria-hidden="true" />;
}

function FallbackIllustration({ name }) {
  return (
    <div className="exercise-card__fallback" aria-label={`sin imagen para ${name}`}>
      <svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
        <circle cx="32" cy="20" r="6" fill="currentColor" opacity="0.4" />
        <rect x="20" y="28" width="24" height="28" rx="6" fill="currentColor" opacity="0.3" />
      </svg>
      <span>{name}</span>
    </div>
  );
}
