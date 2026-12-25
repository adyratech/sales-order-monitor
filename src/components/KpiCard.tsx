import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface Props {
  label: string;
  value: string | null;
  note: ReactNode;
  icon: IconName;
  tone?: string;
}

/** A null value shows a loading placeholder. */
export function KpiCard({ label, value, note, icon, tone = 'accent' }: Props) {
  return (
    <div className={`kpi tone-${tone}`} aria-busy={value === null}>
      <dt>
        <Icon name={icon} /> {label}
      </dt>
      {value === null ? (
        <dd>
          <span className="skeleton kpi-skeleton" />
        </dd>
      ) : (
        <>
          <dd className="kpi-value">{value}</dd>
          <dd className="kpi-note">{note}</dd>
        </>
      )}
    </div>
  );
}
