import { useEffect, useState } from 'react';
import { fetchExerciseByQuery } from '../services/exerciseApi';

// Resuelve la query de un ejercicio a un objeto { gifUrl, instructions, ... }.
// Devuelve `loading`, `data` y `error` para que los cards manejen skeletons/fallbacks.
export function useExerciseImage(apiQuery) {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, data: null, error: null });

    fetchExerciseByQuery(apiQuery)
      .then((data) => {
        if (cancelled) return;
        setState({ loading: false, data, error: data ? null : 'not-found' });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ loading: false, data: null, error: err?.message || 'error' });
      });

    return () => {
      cancelled = true;
    };
  }, [apiQuery?.name]);

  return state;
}
