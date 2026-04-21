import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Timer as TimerIcon } from 'lucide-react';
import { useExerciseImage } from '../hooks/useExerciseImages';
import './ExerciseDetail.css';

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

/**
 * @param {{
 *   exercise: object | null,
 *   accent: string,
 *   onClose: () => void,
 *   onStartTimer: () => void,
 * }} props
 */
export function ExerciseDetail({ exercise, accent, onClose, onStartTimer }) {
  const open = !!exercise;
  const { loading, data } = useExerciseImage(exercise?.apiQuery ?? {});
  const frame = useFrameCycler(data?.gifUrl, data?.altFrame);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ex-detail__overlay"
          style={{ '--day-accent': accent }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="ex-detail"
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={exercise.name}
          >
            <button
              type="button"
              className="ex-detail__close"
              onClick={onClose}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            <div className="ex-detail__media">
              {loading ? (
                <div className="ex-detail__skeleton" />
              ) : frame ? (
                <img src={frame} alt={exercise.name} />
              ) : (
                <div className="ex-detail__empty">Sin imagen disponible</div>
              )}
            </div>

            <div className="ex-detail__body">
              <span className="ex-detail__eyebrow">Ejercicio</span>
              <h2 className="ex-detail__title">{exercise.name}</h2>

              <div className="ex-detail__meta">
                <span className="ex-detail__stat">
                  {exercise.reps
                    ? `${exercise.sets} × ${exercise.reps}`
                    : `${exercise.sets} × ${exercise.duration}s`}
                </span>
                {exercise.rest > 0 && (
                  <span className="ex-detail__chip">
                    <TimerIcon size={14} /> descanso {exercise.rest}s
                  </span>
                )}
                {data?.target && (
                  <span className="ex-detail__chip">🎯 {data.target}</span>
                )}
                {data?.equipment && (
                  <span className="ex-detail__chip">🏋️ {data.equipment}</span>
                )}
              </div>

              <section className="ex-detail__section">
                <h3>Tip técnico</h3>
                <p>{exercise.tip}</p>
              </section>

              {Array.isArray(data?.instructions) && data.instructions.length > 0 && (
                <section className="ex-detail__section">
                  <h3>Paso a paso</h3>
                  <ol className="ex-detail__steps">
                    {data.instructions.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </section>
              )}

              {exercise.duration && (
                <button
                  type="button"
                  className="ex-detail__cta"
                  onClick={onStartTimer}
                >
                  <Play size={18} strokeWidth={2.5} />
                  Iniciar timer de {exercise.duration}s
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
