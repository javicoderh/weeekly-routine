import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ROUTINE } from './data/routine';
import { useCurrentDay } from './hooks/useCurrentDay';
import { formatDate } from './utils/dateUtils';
import { loadTodayProgress, saveTodayProgress } from './utils/storage';
import { DayHero } from './components/DayHero';
import { ExerciseCard } from './components/ExerciseCard';
import { ExerciseDetail } from './components/ExerciseDetail';
import { ProgressBar } from './components/ProgressBar';
import { RestTimer } from './components/RestTimer';
import { WeekNav } from './components/WeekNav';
import './App.css';

function App() {
  const currentDay = useCurrentDay();
  const [selectedDay, setSelectedDay] = useState(currentDay);

  // Al cambiar el día real (cruzó medianoche), mover la selección al día de hoy.
  useEffect(() => {
    setSelectedDay(currentDay);
  }, [currentDay]);

  const day = ROUTINE[selectedDay];
  const isToday = selectedDay === currentDay;

  const [completed, setCompleted] = useState(() => loadTodayProgress());
  useEffect(() => {
    saveTodayProgress(completed);
  }, [completed]);

  // Si cambia el día real, reiniciamos el progreso.
  useEffect(() => {
    setCompleted(loadTodayProgress());
  }, [currentDay]);

  const toggleComplete = useCallback(
    (id) => {
      setCompleted((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [],
  );

  const [detailExercise, setDetailExercise] = useState(null);
  const [timer, setTimer] = useState(null); // { seconds, label }

  const openDetail = useCallback((exercise) => setDetailExercise(exercise), []);
  const closeDetail = useCallback(() => setDetailExercise(null), []);
  const startTimer = useCallback((exercise) => {
    setTimer({
      seconds: exercise.duration || exercise.rest || 30,
      label: exercise.duration
        ? `${exercise.name}`
        : `Descanso — ${exercise.name}`,
    });
  }, []);
  const closeTimer = useCallback(() => setTimer(null), []);

  const todayCompleted = isToday ? completed : new Set();
  const dateLabel = useMemo(() => formatDate(), [currentDay]);

  return (
    <div className="app">
      <aside className="app__aside">
        <div className="app__brand">
          <span className="app__logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28">
              <defs>
                <linearGradient id="brand" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#00F5A0" />
                  <stop offset="1" stopColor="#FFB800" />
                </linearGradient>
              </defs>
              <circle cx="16" cy="16" r="14" fill="none" stroke="url(#brand)" strokeWidth="2.5" />
              <path d="M10 16 L14 20 L22 12" fill="none" stroke="url(#brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <h2 className="app__brand-title">Core Daily</h2>
            <p className="app__brand-sub">Tu rutina, un día por vez</p>
          </div>
        </div>

        <WeekNav
          currentDay={currentDay}
          selectedDay={selectedDay}
          onSelect={setSelectedDay}
        />

        {isToday && (
          <ProgressBar
            completed={completed.size}
            total={day.exercises.length}
            accent={day.accent}
          />
        )}
      </aside>

      <main className="app__main">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDay}
            className="app__content"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <DayHero day={day} dateLabel={isToday ? dateLabel : `Vista previa · ${day.label}`} />

            <section className="app__exercises">
              <header className="app__section-head">
                <h2 className="app__section-title">Sesión</h2>
                <span className="app__section-hint">
                  Tocá la imagen para ver detalle · tap al check para marcar
                </span>
              </header>

              <div className="app__cards">
                {day.exercises.map((exercise, i) => (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    accent={day.accent}
                    index={i}
                    completed={isToday && completed.has(exercise.id)}
                    onToggleComplete={() =>
                      isToday && toggleComplete(exercise.id)
                    }
                    onOpenDetail={() => openDetail(exercise)}
                  />
                ))}
              </div>
            </section>
          </motion.div>
        </AnimatePresence>
      </main>

      <ExerciseDetail
        exercise={detailExercise}
        accent={day.accent}
        onClose={closeDetail}
        onStartTimer={() => {
          if (detailExercise) startTimer(detailExercise);
          closeDetail();
        }}
      />

      <RestTimer
        open={!!timer}
        seconds={timer?.seconds ?? 0}
        label={timer?.label ?? ''}
        accent={day.accent}
        onClose={closeTimer}
      />
    </div>
  );
}

export default App;
