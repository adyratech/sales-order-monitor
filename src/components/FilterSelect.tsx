import type { Facet } from '../types/salesOrder';

interface Props {
  id: string;
  label: string;
  allLabel: string;
  value: string;
  /** Null while the options load. */
  options: Facet[] | null;
  onChange: (value: string) => void;
}

export function FilterSelect({ id, label, allLabel, value, options, onChange }: Props) {
  // The API ignores letter case, so a hand-typed link may use another case.
  const match = options?.find((option) => option.value.toLowerCase() === value.toLowerCase());
  const selected = match?.value ?? value;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={selected}
        disabled={options === null}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{allLabel}</option>
        {value && !match && <option value={value}>{value}</option>}
        {options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.value}
          </option>
        ))}
      </select>
    </div>
  );
}
