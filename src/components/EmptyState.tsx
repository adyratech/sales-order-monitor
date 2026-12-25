import { Icon } from './Icon';

interface Props {
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ title, message, action }: Props) {
  return (
    <div className="state">
      <Icon name="search" size={26} />
      <h2>{title}</h2>
      <p>{message}</p>
      {action && (
        <button type="button" className="button" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
