import { ChevronLeft, ChevronRight } from 'lucide-react';
import { num } from '../../lib/format';

/** 1 … 4 5 [6] 7 8 … 20: first, last and two around the current page. */
export function pageList(page: number, pages: number): (number | '…')[] {
  const keep = new Set([1, pages, page - 2, page - 1, page, page + 1, page + 2].filter((p) => p >= 1 && p <= pages));
  const sorted = [...keep].sort((x, y) => x - y);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
}

export function Pagination({ page, pages, total, pageSize, onPage }: { page: number; pages: number; total: number; pageSize: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav className="mt-8 flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="الصفحات">
      <span className="text-sm text-muted">عرض {num(from)}–{num(to)} من {num(total)}</span>
      <div className="flex items-center gap-1">
        <button className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronRight className="size-4" />السابق</button>
        {pageList(page, pages).map((p, i) => p === '…'
          ? <span key={`gap-${i}`} className="px-1.5 text-muted">…</span>
          : <button key={p} onClick={() => onPage(p)} aria-current={p === page ? 'page' : undefined}
              className={`grid size-8 place-items-center rounded-lg text-xs font-semibold transition ${p === page ? 'bg-brand text-brand-ink shadow-[var(--shadow-glow)]' : 'text-muted hover:bg-brand-50 hover:text-brand'}`}>{num(p)}</button>)}
        <button className="btn-ghost btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>التالي<ChevronLeft className="size-4" /></button>
      </div>
    </nav>
  );
}
