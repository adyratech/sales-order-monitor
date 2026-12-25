import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../services/apiError';
import type { RequestOptions } from '../services/httpClient';

interface ApiState<T> {
  data: T | null;
  error: ApiError | null;
  isFetching: boolean;
  updatedAt: Date | null;
}

/**
 * Loads data and tracks loading, error and refresh.
 *
 * - A new `key` starts a new request and cancels the one before it, so a slow
 *   old answer can never replace a newer one.
 * - Old data stays on screen while new data loads.
 */
export function useApi<T>(key: string, load: (options: RequestOptions) => Promise<T>) {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    error: null,
    isFetching: true,
    updatedAt: null,
  });
  const [refreshCount, setRefreshCount] = useState(0);
  const lastRefresh = useRef(0);
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    const controller = new AbortController();
    const fresh = refreshCount !== lastRefresh.current;
    lastRefresh.current = refreshCount;

    setState((previous) => ({ ...previous, error: null, isFetching: true }));
    loadRef
      .current({ signal: controller.signal, fresh })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ data, error: null, isFetching: false, updatedAt: new Date() });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const apiError = error instanceof ApiError ? error : new ApiError('invalid-response');
        setState((previous) => ({
          ...previous,
          data: null,
          error: apiError,
          isFetching: false,
        }));
      });

    return () => controller.abort();
  }, [key, refreshCount]);

  const refresh = useCallback(() => setRefreshCount((count) => count + 1), []);
  return { ...state, refresh };
}
