import { statusTone } from '../utils/status';

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge tone-${statusTone(status)}`}>{status || 'Unknown'}</span>;
}
