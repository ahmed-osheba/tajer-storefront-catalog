import { NavLink } from 'react-router-dom';
import { Store } from 'lucide-react';

/** Tajer's logo mark (same artwork as the platform's app icon). */
export function TajerMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tajer-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7c5cff" /><stop offset="1" stopColor="#3a26bd" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#tajer-g)" />
      <path d="M18 23h28l-3 19a4 4 0 0 1-4 3.4H25a4 4 0 0 1-4-3.4z" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M26 23a6 6 0 0 1 12 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="44" cy="17" r="5" fill="#2dd4bf" />
    </svg>
  );
}

const STORES = [
  { slug: 'nakhla', label: 'متجر نخلة' },
  { slug: 'oud-house', label: 'دار العود' },
];

/** The slim platform bar: Tajer's name and mark, and a switch between two demo stores (each one a tenant). */
export function PlatformBar() {
  return (
    <div className="border-b border-line bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
        <div className="flex items-center gap-2.5">
          <TajerMark className="size-8 drop-shadow-[0_6px_14px_rgba(91,67,245,.35)]" />
          <span className="text-lg font-bold tracking-tight">تاجر</span>
        </div>
        <span className="h-5 w-px bg-line" />
        <span className="text-sm font-medium text-muted">واجهة المتجر</span>
        <div className="ms-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted sm:inline">معاينة متجر:</span>
          <nav className="flex rounded-xl border border-line bg-surface p-0.5" aria-label="المتاجر">
            {STORES.map((s) => (
              <NavLink key={s.slug} to={`/s/${s.slug}`}
                className={({ isActive }) => `flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-semibold transition ${isActive ? 'bg-card text-brand shadow-sm' : 'text-muted hover:text-ink'}`}>
                <Store className="size-3.5" />{s.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
