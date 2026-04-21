import { motion } from 'framer-motion';
import './ProgressBar.css';

/**
 * @param {{ completed: number, total: number, accent: string }} props
 */
export function ProgressBar({ completed, total, accent }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const done = completed === total && total > 0;

  return (
    <div className="progress-bar" style={{ '--day-accent': accent }}>
      <div className="progress-bar__head">
        <span className="progress-bar__label">
          {done ? '✓ Sesión completa' : 'Progreso de hoy'}
        </span>
        <span className="progress-bar__value">
          {completed}/{total} · {pct}%
        </span>
      </div>
      <div className="progress-bar__track" aria-hidden="true">
        <motion.div
          className="progress-bar__fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>
    </div>
  );
}
