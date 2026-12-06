import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

interface LoaderState<T> {
  data: T | undefined;
  error: string | null;
  loading: boolean;
  /** Re-runs the loader (e.g. after a mutation). */
  reload: () => void;
}

/**
 * Runs an async loader on mount and whenever `key` changes; ignores stale results.
 * `key` should capture everything the loader depends on (e.g. a route param).
 */
export function useLoader<T>(load: () => Promise<T>, key: string = ''): LoaderState<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const loadRef = useRef(load);

  useLayoutEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let cancelled = false;
    loadRef
      .current()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Something went wrong');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data, error, loading, reload };
}
