import { AlertCircle, Inbox } from 'lucide-react';
import { Button } from './Button.jsx';

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="sb-state-box">
      <Icon size={28} className="sb-state-box__icon" aria-hidden="true" />
      <h3 className="sb-state-box__title">{title}</h3>
      {description && <p className="sb-state-box__desc">{description}</p>}
      {action && <div className="sb-state-box__action">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Unable to load data', message, onRetry }) {
  return (
    <div className="sb-state-box sb-state-box--error" role="alert">
      <AlertCircle size={28} className="sb-state-box__icon sb-state-box__icon--error" aria-hidden="true" />
      <h3 className="sb-state-box__title">{title}</h3>
      {message && <p className="sb-state-box__desc">{message}</p>}
      {onRetry && (
        <div className="sb-state-box__action">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
