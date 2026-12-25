import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { getFacets } from '../services/salesOrders';
import type { OrderQuery } from '../types/salesOrder';
import { FilterSelect } from './FilterSelect';
import { SearchInput } from './SearchInput';

interface Props {
  query: OrderQuery;
  onChange: (change: Partial<OrderQuery>) => void;
}

export function OrderFilters({ query, onChange }: Props) {
  const { data: facets, error, refresh } = useApi('facets', getFacets);
  // A new key clears search text that was typed but not sent yet.
  const [searchKey, setSearchKey] = useState(0);
  const hasFilters = Boolean(query.q || query.site || query.status);

  const reset = () => {
    setSearchKey((key) => key + 1);
    onChange({ q: '', site: '', status: '' });
  };

  return (
    <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <SearchInput key={searchKey} value={query.q} onChange={(q) => onChange({ q })} />
      <FilterSelect
        id="site"
        label="Branch"
        allLabel="All branches"
        value={query.site}
        options={facets?.sites ?? null}
        onChange={(site) => onChange({ site })}
      />
      <FilterSelect
        id="status"
        label="Status"
        allLabel="All statuses"
        value={query.status}
        options={facets?.statuses ?? null}
        onChange={(status) => onChange({ status })}
      />
      <button type="button" className="button" onClick={reset} disabled={!hasFilters}>
        Reset filters
      </button>
      {error && (
        <p className="filters-error" role="alert">
          Branch and status lists could not load.{' '}
          <button type="button" className="link-button" onClick={refresh}>
            Try again
          </button>
        </p>
      )}
    </form>
  );
}
