import { Badge } from './Badge.jsx';

const STATUS_MAP = {
  PENDING: { variant: 'warning', label: 'Pending' },
  ACCEPTED: { variant: 'success', label: 'Accepted' },
  COMPLETED: { variant: 'success', label: 'Completed' },
  APPROVED: { variant: 'success', label: 'Approved' },
  REJECTED: { variant: 'danger', label: 'Rejected' },
  BANNED: { variant: 'danger', label: 'Banned' },
  CANCELLED: { variant: 'neutral', label: 'Cancelled' },
  WITHDRAWN: { variant: 'neutral', label: 'Withdrawn' },
  PUBLIC: { variant: 'info', label: 'Public' },
  PRIVATE: { variant: 'neutral', label: 'Private' },
  ACTIVE: { variant: 'success', label: 'Active' },
  OFFERED: { variant: 'primary', label: 'Offered' },
  WANTED: { variant: 'info', label: 'Wanted' },
};

export function StatusBadge({ status, label }) {
  const key = String(status || '').toUpperCase();
  const config = STATUS_MAP[key] || { variant: 'neutral', label: status || 'Unknown' };
  return <Badge variant={config.variant}>{label || config.label}</Badge>;
}
