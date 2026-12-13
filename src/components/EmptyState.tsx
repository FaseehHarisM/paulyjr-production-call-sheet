import type { ReactNode } from 'react';

type EmptyStateProps = {
  message: string;
  hint?: string;
  action?: ReactNode;
  variant?: 'editor' | 'document';
};

export function EmptyState({
  message,
  hint,
  action,
  variant = 'document',
}: EmptyStateProps) {
  return (
    <div className={`empty-state empty-state--${variant}`}>
      <p className="empty-state__message">{message}</p>
      {hint ? <p className="empty-state__hint">{hint}</p> : null}
      {action ? <div className="empty-state__action">{action}</div> : null}
    </div>
  );
}
