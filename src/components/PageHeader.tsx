import { useEffect } from 'react';
import { formatLongDate, formatTime } from '../utils/format';
import { Icon } from './Icon';

interface Props {
  title: string;
  description: string;
  updatedAt: Date | null;
  isFetching: boolean;
  onRefresh: () => void;
}

export function PageHeader({ title, description, updatedAt, isFetching, onRefresh }: Props) {
  useEffect(() => {
    document.title = `${title} · Sales Order Monitor`;
  }, [title]);

  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="page-header-side">
        <div className="page-date">
          <span>{formatLongDate(new Date())}</span>
          <small>{updatedAt ? `Data loaded at ${formatTime(updatedAt)}` : 'Loading data…'}</small>
        </div>
        <button type="button" className="button" onClick={onRefresh} disabled={isFetching}>
          <Icon name="refresh" size={16} /> {isFetching ? 'Loading…' : 'Refresh'}
        </button>
      </div>
    </header>
  );
}
