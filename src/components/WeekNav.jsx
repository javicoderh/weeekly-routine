import { motion } from 'framer-motion';
import { DAY_KEYS, ROUTINE } from '../data/routine';
import './WeekNav.css';

/**
 * @param {{
 *   currentDay: string,
 *   selectedDay: string,
 *   onSelect: (dayKey: string) => void,
 * }} props
 */
export function WeekNav({ currentDay, selectedDay, onSelect }) {
  return (
    <nav className="week-nav" aria-label="Navegación semanal">
      <ul className="week-nav__list">
        {DAY_KEYS.map((key) => {
          const day = ROUTINE[key];
          const isToday = key === currentDay;
          const isSelected = key === selectedDay;
          return (
            <li key={key}>
              <button
                type="button"
                className={`week-nav__item ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`}
                style={{ '--day-accent': day.accent }}
                onClick={() => onSelect(key)}
                aria-current={isToday ? 'date' : undefined}
              >
                {isSelected && (
                  <motion.span
                    layoutId="week-nav-pill"
                    className="week-nav__pill"
                    transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                  />
                )}
                <span className="week-nav__letter" aria-hidden="true">
                  {day.label.slice(0, 1)}
                </span>
                <span className="week-nav__full">{day.label}</span>
                {isToday && <span className="week-nav__dot" aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
