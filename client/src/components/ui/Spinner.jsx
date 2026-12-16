import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading...', size = 18 }) {
  return (
    <span className="sb-spinner" role="status" aria-live="polite">
      <Loader2 size={size} className="sb-spinner__icon" aria-hidden="true" />
      {label && <span>{label}</span>}
    </span>
  );
}
