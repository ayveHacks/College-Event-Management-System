export function StatusBadge({ status }) {
  const map = {
    Confirmed:   'status-confirmed',
    Pending:     'status-pending',
    Cancelled:   'status-cancelled',
    Upcoming:    'status-upcoming',
    Completed:   'status-completed',
    Ongoing:     'status-ongoing',
    Success:     'status-confirmed',
    Failed:      'status-cancelled',
    Requested:   'status-pending',
    Rejected:    'status-cancelled',
    Participated:'status-confirmed',
    Absent:      'status-cancelled',
  };
  return (
    <span className={`badge ${map[status] || 'bg-slate-700 text-slate-300'}`}>
      {status}
    </span>
  );
}

export function EventTypeBadge({ type }) {
  const map = {
    Technical: 'bg-blue-900/50 text-blue-400 border border-blue-700',
    Cultural:  'bg-pink-900/50 text-pink-400 border border-pink-700',
    Sports:    'bg-orange-900/50 text-orange-400 border border-orange-700',
    Workshop:  'bg-purple-900/50 text-purple-400 border border-purple-700',
    Seminar:   'bg-teal-900/50 text-teal-400 border border-teal-700',
    Other:     'bg-slate-700 text-slate-300 border border-slate-600',
  };
  return <span className={`badge ${map[type] || map.Other}`}>{type}</span>;
}
