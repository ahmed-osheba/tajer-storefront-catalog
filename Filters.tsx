import { ArrowDownUp, Loader2, PackageCheck, Search, X } from 'lucide-react';
import { useDebouncedField } from '../../lib/useDebounced';
import { money, num } from '../../lib/format';
import { SORTS, type CatalogParams } from './useCatalogParams';
import type { Category, SortKey } from './types';

export function SearchBox({ value, onCommit, busy }: { value: string; onCommit: (q: string) => void; busy: boolean }) {
  const [text, setText] = useDebouncedField(value, (v) => onCommit(v.trim()), 350, (a, b) => a.trim() === b.trim());
  return (
    <div className="relative flex-1">
      <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} maxLength={100}
        placeholder="ابحث في المتجر: تمر سكري، قهوة خولاني، دلة…" aria-label="بحث في منتجات المتجر"
        className="input h-12 rounded-2xl ps-12 pe-12 text-[15px] [&::-webkit-search-cancel-button]:hidden" />
      <div className="absolute end-3 top-1/2 flex -translate-y-1/2 items-center">
        {busy ? <Loader2 className="size-5 animate-spin text-brand" aria-label="جارٍ البحث" />
          : text && <button className="icon-btn size-8" onClick={() => setText('')} aria-label="مسح البحث"><X className="size-4" /></button>}
      </div>
    </div>
  );
}

export function SortSelect({ value, onChange }: { value: SortKey; onChange: (s: SortKey) => void }) {
  return (
    <label className="relative flex h-12 items-center gap-2 rounded-2xl border border-line bg-card ps-4 pe-2 text-sm" style={{ boxShadow: 'var(--shadow-soft)' }}>
      <ArrowDownUp className="size-4 text-muted" />
      <span className="whitespace-nowrap text-muted">ترتيب:</span>
      <select value={value} onChange={(e) => onChange(e.target.value as SortKey)} aria-label="ترتيب المنتجات"
        className="h-full cursor-pointer bg-transparent pe-2 font-semibold text-ink focus:outline-none">
        {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
      </select>
    </label>
  );
}

export function CategoryChips({ categories, active, total, onPick }: { categories: Category[]; active: string; total: number; onPick: (slug: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="الأقسام">
      <CategoryChip label="كل المنتجات" count={total} on={!active} onClick={() => onPick('')} />
      {categories.map((c) => <CategoryChip key={c.id} label={c.name} count={c.productCount} on={active === c.slug} onClick={() => onPick(active === c.slug ? '' : c.slug)} />)}
    </div>
  );
}

function CategoryChip({ label, count, on, onClick }: { label: string; count: number; on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`chip ${on ? 'chip-on' : ''}`}>
      {label}
      <span className={`rounded-full px-1.5 text-[11px] ${on ? 'bg-brand text-brand-ink' : 'bg-surface text-muted'}`}>{num(count)}</span>
    </button>
  );
}

type Range = [number, number];
const sameRange = (a: Range, b: Range) => a[0] === b[0] && a[1] === b[1];

/** Min/max price: a dual slider and two number boxes, committed to the URL after a short pause. */
export function PriceFilter({ bounds, min, max, currency, onCommit }: {
  bounds: Range; min?: number; max?: number; currency: string; onCommit: (min?: number, max?: number) => void;
}) {
  const [lo, hi] = bounds;
  const external: Range = [min ?? lo, max ?? hi];
  const [[a, b], setRange] = useDebouncedField<Range>(external, ([x, y]) => onCommit(x > lo ? x : undefined, y < hi ? y : undefined), 400, sameRange);
  const span = Math.max(1, hi - lo);
  const pct = (v: number) => ((Math.min(Math.max(v, lo), hi) - lo) / span) * 100;
  const presets: { label: string; r: Range }[] = [
    { label: `أقل من ${num(50)}`, r: [lo, 50] },
    { label: `${num(50)} – ${num(100)}`, r: [50, 100] },
    { label: `أكثر من ${num(100)}`, r: [100, hi] },
  ];

  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold">السعر</h3>
        <span className="text-xs font-semibold text-brand">{money(a, currency)} – {money(b, currency)}</span>
      </div>
      <div className="range-dual">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line" />
        <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand" style={{ insetInlineStart: `${pct(a)}%`, width: `${pct(b) - pct(a)}%` }} />
        <input type="range" min={lo} max={hi} step={5} value={a} aria-label="أقل سعر" style={{ zIndex: a >= hi - 5 ? 2 : undefined }} onChange={(e) => setRange([Math.min(Number(e.target.value), b), b])} />
        <input type="range" min={lo} max={hi} step={5} value={b} aria-label="أعلى سعر" onChange={(e) => setRange([a, Math.max(Number(e.target.value), a)])} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <NumberBox label="من" value={a} onChange={(v) => setRange([Math.min(v, b), b])} />
        <NumberBox label="إلى" value={b} onChange={(v) => setRange([a, Math.max(v, a)])} />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {presets.map((p) => {
          const on = sameRange([a, b], p.r);
          return <button key={p.label} type="button" onClick={() => setRange(on ? bounds : p.r)} className={`chip px-2.5 py-1 text-xs ${on ? 'chip-on' : ''}`}>{p.label}</button>;
        })}
      </div>
    </section>
  );
}

function NumberBox({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-3 text-sm transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/12">
      <span className="text-xs text-muted">{label}</span>
      <input type="number" inputMode="decimal" min={0} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="w-full min-w-0 bg-transparent font-semibold focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
      <span className="text-[11px] text-muted">ر.س</span>
    </label>
  );
}

export function StockSwitch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <section className="card flex items-center gap-3 p-4">
      <div className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><PackageCheck className="size-5" /></div>
      <div className="flex-1">
        <div className="text-sm font-bold">المتوفر فقط</div>
        <div className="text-xs text-muted">إخفاء المنتجات التي نفدت</div>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label="المتوفر فقط" onClick={() => onChange(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-brand' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? 'start-[22px]' : 'start-0.5'}`} />
      </button>
    </section>
  );
}

/** Removable pills for every filter in effect. */
export function ActiveFilters({ params, categories, currency, update, clearAll }: {
  params: CatalogParams; categories: Category[]; currency: string;
  update: (p: Partial<CatalogParams>) => void; clearAll: () => void;
}) {
  const pills: { key: string; label: string; clear: () => void }[] = [];
  if (params.q) pills.push({ key: 'q', label: `بحث: «${params.q}»`, clear: () => update({ q: '' }) });
  if (params.cat) pills.push({ key: 'cat', label: categories.find((c) => c.slug === params.cat)?.name ?? params.cat, clear: () => update({ cat: '' }) });
  if (params.min !== undefined || params.max !== undefined) {
    const label = params.min !== undefined && params.max !== undefined ? `${money(params.min, currency)} – ${money(params.max, currency)}`
      : params.min !== undefined ? `من ${money(params.min, currency)}` : `حتى ${money(params.max!, currency)}`;
    pills.push({ key: 'price', label, clear: () => update({ min: undefined, max: undefined }) });
  }
  if (params.stock) pills.push({ key: 'stock', label: 'المتوفر فقط', clear: () => update({ stock: false }) });
  if (!pills.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {pills.map((p) => (
        <span key={p.key} className="badge border border-brand/20 bg-brand-50 py-1 ps-3 pe-1.5 text-brand">
          {p.label}
          <button className="grid size-5 place-items-center rounded-full hover:bg-brand/15" onClick={p.clear} aria-label={`إزالة ${p.label}`}><X className="size-3.5" /></button>
        </span>
      ))}
      <button className="text-xs font-semibold text-muted underline-offset-4 hover:text-ink hover:underline" onClick={clearAll}>مسح الكل</button>
    </div>
  );
}
