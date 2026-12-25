import type { ApiError } from '../services/apiError';
import { Icon } from './Icon';

export function ErrorState({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <Icon name="alert" size={26} />
      <h2>{error.title}</h2>
      <p>
        {error.message}
        {error.status ? ` (HTTP ${error.status})` : ''}
      </p>
      <button type="button" className="button button-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
