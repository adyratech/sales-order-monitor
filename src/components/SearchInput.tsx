import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

const DEBOUNCE_MS = 350;

interface Props {
  value: string;
  onChange: (value: string) => void;
}

/** Waits until typing stops before it reports a change. Enter skips the wait. */
export function SearchInput({ value, onChange }: Props) {
  const [draft, setDraft] = useState(value);
  const lastValue = useRef(value);

  // Follow changes from outside, such as the browser's Back button.
  useEffect(() => {
    if (value !== lastValue.current) {
      lastValue.current = value;
      setDraft(value);
    }
  }, [value]);

  const commit = (text: string) => {
    const next = text.trim();
    if (next === value) return;
    lastValue.current = next;
    onChange(next);
  };
  const commitRef = useRef(commit);
  useEffect(() => {
    commitRef.current = commit;
  });

  useEffect(() => {
    const timer = setTimeout(() => commitRef.current(draft), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft]);

  return (
    <div className="field field-search">
      <label htmlFor="search">Search</label>
      <div className="search-box">
        <Icon name="search" size={16} />
        <input
          id="search"
          type="search"
          value={draft}
          maxLength={100}
          autoComplete="off"
          placeholder="Order, customer, account, PO or sales taker"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && commit(draft)}
        />
      </div>
    </div>
  );
}
