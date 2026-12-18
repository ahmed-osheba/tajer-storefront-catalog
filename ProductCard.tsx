import { Star } from 'lucide-react';
import { money, num } from '../../lib/format';
import type { ProductCard as Product } from './types';

export function Stars({ value, count }: { value: number; count: number }) {
  if (count === 0) return <span className="text-xs text-muted">لا توجد تقييمات بعد</span>;
  return (
    <span className="inline-flex items-center gap-1" aria-label={`التقييم ${value.toFixed(1)} من 5`}>
      <span className="flex text-amber-500">
        {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="size-3.5" fill={i <= Math.round(value) ? 'currentColor' : 'none'} strokeWidth={1.8} />)}
      </span>
      <span className="text-xs font-semibold text-ink">{value.toFixed(1)}</span>
      <span className="text-xs text-muted">({num(count)})</span>
    </span>
  );
}

export function ProductCard({ p, currency }: { p: Product; currency: string }) {
  return (
    <article className="group flex animate-rise flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[var(--shadow-lift)]" style={{ boxShadow: 'var(--shadow-soft)' }}>
      <div className="relative aspect-square overflow-hidden bg-surface">
        <img src={p.imageUrl} alt={p.name} loading="lazy" width={400} height={400}
          className={`size-full object-cover transition duration-500 group-hover:scale-105 ${p.inStock ? '' : 'opacity-60 grayscale'}`} />
        <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {p.discountPercent && <span className="badge bg-red-500 text-white shadow-sm">خصم {num(p.discountPercent)}٪</span>}
          {p.isNew && <span className="badge bg-brand text-brand-ink shadow-sm">جديد</span>}
        </div>
        {!p.inStock && (
          <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/45 to-transparent pb-3 pt-10">
            <span className="badge bg-white/95 text-ink">نفدت الكمية</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <span className="text-[11px] font-semibold text-muted">{p.categoryName}</span>
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-ink group-hover:text-brand">{p.name}</h3>
        <Stars value={p.ratingAverage} count={p.ratingCount} />
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1.5">
          <span className={`text-base font-bold ${p.compareAtPrice ? 'text-red-600' : 'text-ink'}`}>{money(p.price, currency)}</span>
          {p.compareAtPrice && <span className="text-xs text-muted line-through">{money(p.compareAtPrice, currency)}</span>}
        </div>
        <StockLine p={p} />
      </div>
    </article>
  );
}

function StockLine({ p }: { p: Product }) {
  if (!p.inStock) return <span className="flex items-center gap-1.5 text-xs text-muted"><i className="size-1.5 rounded-full bg-slate-300" />غير متوفر حاليًا</span>;
  if (p.onlyLeft) return <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600"><i className="size-1.5 rounded-full bg-amber-500" />بقي {num(p.onlyLeft)} فقط</span>;
  return <span className="flex items-center gap-1.5 text-xs text-emerald-700"><i className="size-1.5 rounded-full bg-emerald-500" />متوفر</span>;
}

export function ProductGridSkeleton({ n = 8 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="جارٍ تحميل المنتجات">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-line bg-card">
          <div className="skeleton aspect-square rounded-none" />
          <div className="space-y-2 p-3.5"><div className="skeleton h-3 w-16" /><div className="skeleton h-4 w-4/5" /><div className="skeleton h-3 w-24" /><div className="skeleton h-5 w-20" /></div>
        </div>
      ))}
    </div>
  );
}
