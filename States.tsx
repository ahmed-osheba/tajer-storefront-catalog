import type { ReactNode } from 'react';
import { CircleAlert, type LucideIcon } from 'lucide-react';

/** Empty / not-found state with the platform's soft glowing icon. */
export function Empty({ icon: Icon, title, description, children }: { icon: LucideIcon; title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="card flex animate-rise flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="relative mb-1">
        <div className="absolute inset-0 scale-150 rounded-full bg-brand/10 blur-2xl" />
        <div className="relative grid size-16 place-items-center rounded-3xl border border-brand/15 bg-gradient-to-b from-brand-50 to-card text-brand shadow-sm">
          <Icon className="size-7" strokeWidth={1.7} />
        </div>
      </div>
      <p className="text-base font-bold">{title}</p>
      {description && <p className="max-w-sm text-sm leading-6 text-muted">{description}</p>}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700">
      <CircleAlert className="size-5 shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && <button className="btn-ghost btn-sm" onClick={onRetry}>إعادة المحاولة</button>}
    </div>
  );
}
