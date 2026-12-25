import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { OrderQuery } from '../types/salesOrder';
import { changeQuery, readQuery, writeQuery } from '../utils/orderQuery';

/**
 * Keeps filters, sorting and page in the page address. This makes a filtered
 * view shareable, and Back and Forward work.
 */
export function useOrderQuery() {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => readQuery(params), [params]);

  const update = useCallback(
    (change: Partial<OrderQuery>, options?: { replace?: boolean }) =>
      setParams(writeQuery(changeQuery(query, change)), options),
    [query, setParams],
  );
  return { query, update };
}
