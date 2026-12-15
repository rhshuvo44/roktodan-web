import type { ReactNode } from 'react';
import { AlertCircle, Loader2, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';

export function LoadingState({ label, className }: { label?: string; className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex flex-col items-center justify-center gap-3 py-12 text-center', className)}
    >
      <Loader2 className="size-8 animate-spin text-bloodRed" aria-hidden />
      {label && <p className="text-sm text-charcoal/70">{label}</p>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel,
  className,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-bloodRed/20 bg-white px-6 py-10 text-center',
        className,
      )}
    >
      <AlertCircle className="size-10 text-bloodRed" aria-hidden />
      {title && <h3 className="text-lg font-semibold text-charcoal">{title}</h3>}
      <p className="max-w-md text-sm leading-relaxed text-charcoal/70">{description}</p>
      {onRetry && (
        <Button type="button" onClick={onRetry} className="mt-2">
          {retryLabel || 'Retry'}
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-charcoal/20 bg-white px-6 py-10 text-center',
        className,
      )}
    >
      <Inbox className="size-10 text-healthGreen" aria-hidden />
      {title && <h3 className="text-lg font-semibold text-charcoal">{title}</h3>}
      <p className="max-w-md text-sm leading-relaxed text-charcoal/70">{description}</p>
      {children}
    </div>
  );
}
