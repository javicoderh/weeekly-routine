import { motion } from 'framer-motion';
import './DayHero.css';

/**
 * @param {{
 *   day: { label: string, focus: string, subtitle: string, accent: string, exercises: Array },
 *   dateLabel: string,
 * }} props
 */
export function DayHero({ day, dateLabel }) {
  const { label, focus, subtitle, accent, exercises } = day;

  const totalSets = exercises.reduce((acc, e) => acc + e.sets, 0);
  const totalMinutes = Math.max(
    1,
    Math.round(
      exercises.reduce((acc, e) => {
        const work = e.duration ? e.duration * e.sets : (e.reps || 10) * 2 * e.sets;
        const rest = (e.rest || 0) * e.sets;
        return acc + work + rest;
      }, 0) / 60,
    ),
  );

  return (
    <motion.header
      className="day-hero"
      style={{ '--day-accent': accent }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="day-hero__glow" aria-hidden="true" />

      <div className="day-hero__top">
        <span className="day-hero__date">{dateLabel}</span>
        <span className="day-hero__badge">Hoy es {label}</span>
      </div>

      <h1 className="day-hero__focus">{focus}</h1>
      <p className="day-hero__subtitle">{subtitle}</p>

      <dl className="day-hero__stats">
        <Stat value={exercises.length} label="ejercicios" />
        <Divider />
        <Stat value={totalMinutes} label="minutos" />
        <Divider />
        <Stat value={totalSets} label="series" />
      </dl>
    </motion.header>
  );
}

function Stat({ value, label }) {
  return (
    <div className="day-hero__stat">
      <dt className="day-hero__stat-value">{value}</dt>
      <dd className="day-hero__stat-label">{label}</dd>
    </div>
  );
}

function Divider() {
  return <span className="day-hero__divider" aria-hidden="true" />;
}
