import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import './RestTimer.css';

const SIZE = 260;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * @param {{
 *   open: boolean,
 *   seconds: number,
 *   label: string,
 *   accent: string,
 *   onClose: () => void,
 * }} props
 */
export function RestTimer({ open, seconds, label, accent, onClose }) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(true);
  const endRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setRemaining(seconds);
    setRunning(true);
  }, [open, seconds]);

  useEffect(() => {
    if (!open || !running) return;
    const tick = () => {
      setRemaining((r) => {
        if (r <= 0.1) {
          setRunning(false);
          tryHaptic();
          return 0;
        }
        return +(r - 0.1).toFixed(1);
      });
    };
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [open, running]);

  const progress = seconds > 0 ? remaining / seconds : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const done = remaining <= 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="rest-timer__overlay"
          style={{ '--timer-accent': accent }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="rest-timer"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={label}
          >
            <button
              type="button"
              className="rest-timer__close"
              onClick={onClose}
              aria-label="Cerrar timer"
            >
              <X size={20} />
            </button>

            <p className="rest-timer__label">{label}</p>

            <div className="rest-timer__ring">
              <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="rest-timer__svg">
                <circle
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth={STROKE}
                />
                <circle
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke="var(--timer-accent)"
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                  style={{ transition: 'stroke-dashoffset 100ms linear' }}
                />
              </svg>

              <div className="rest-timer__text">
                <span className="rest-timer__time" ref={endRef}>
                  {Math.ceil(remaining)}
                </span>
                <span className="rest-timer__unit">
                  {done ? 'listo!' : 'seg'}
                </span>
              </div>
            </div>

            <div className="rest-timer__controls">
              <button
                type="button"
                className="rest-timer__btn"
                onClick={() => {
                  setRemaining(seconds);
                  setRunning(true);
                }}
                aria-label="Reiniciar"
              >
                <RotateCcw size={18} />
              </button>

              <button
                type="button"
                className="rest-timer__btn is-primary"
                onClick={() => {
                  if (done) {
                    setRemaining(seconds);
                    setRunning(true);
                  } else {
                    setRunning((r) => !r);
                  }
                }}
                aria-label={running ? 'Pausar' : done ? 'Reiniciar' : 'Reanudar'}
              >
                {running ? <Pause size={22} /> : <Play size={22} />}
              </button>

              <button
                type="button"
                className="rest-timer__btn"
                onClick={onClose}
                aria-label="Saltar"
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function tryHaptic() {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate([80, 40, 120]);
    } catch {
      /* ignore */
    }
  }
}
