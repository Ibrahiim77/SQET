interface StatusBadgeProps {
  status: 'Active' | 'Inactive';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const isActive = status === 'Active';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        isActive
          ? 'bg-success-500/15 text-success-400 border border-success-500/20'
          : 'bg-surface-500/15 text-surface-400 border border-surface-500/20'
      }`}
      data-testid={`status-badge-${status.toLowerCase()}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-success-400 animate-pulse' : 'bg-surface-500'}`}
      />
      {status}
    </span>
  );
}
