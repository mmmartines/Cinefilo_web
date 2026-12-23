import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
};

export function EmptyState({ title, description, icon, action, compact = false }: EmptyStateProps) {
  return (
    <section className={`empty-state${compact ? ' empty-state-compact' : ''}`} aria-label={title}>
      <div className="empty-state-icon" aria-hidden="true">{icon || <Inbox size={28} />}</div>
      <div className="empty-state-copy">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="empty-state-action">{action}</div>}
    </section>
  );
}
