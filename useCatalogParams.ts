import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { SortKey } from './types';

/**
 * The address bar is the single source of truth for the filters, so any filtered view can be shared or bookmarked:
 *   /s/nakhla?q=قهوة&cat=coffee&min=40&max=90&stock=1&sort=price_asc&page=2
 */
export interface CatalogParams {
  q: string;
  cat: string;
  min?: number;
  max?: number;
  stock: boolean;
  sort: SortKey;
  page: number;
}

export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'newest', label: 'الأحدث' },
  { key: 'best_selling', label: 'الأكثر مبيعًا' },
  { key: 'price_asc', label: 'السعر: من الأقل' },
  { key: 'price_desc', label: 'السعر: من الأعلى' },
];

const isSort = (v: string | null): v is SortKey => SORTS.some((s) => s.key === v);
const toNum = (v: string | null) => (v !== null && v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : undefined);

export function useCatalogParams() {
  const [sp, setSp] = useSearchParams();

  const params = useMemo<CatalogParams>(() => {
    const sort = sp.get('sort');
    const page = Number(sp.get('page'));
    return {
      q: sp.get('q') ?? '',
      cat: sp.get('cat') ?? '',
      min: toNum(sp.get('min')),
      max: toNum(sp.get('max')),
      stock: sp.get('stock') === '1',
      sort: isSort(sort) ? sort : 'newest',
      page: Number.isInteger(page) && page > 1 ? page : 1,
    };
  }, [sp]);

  /**
   * Changes some params in one URL update. Any filter change goes back to page 1.
   * `replace` is for values that change while typing/dragging, so Back doesn't replay every keystroke.
   */
  const update = useCallback((patch: Partial<CatalogParams>, opts: { replace?: boolean } = {}) => {
    setSp((prev) => {
      const next = new URLSearchParams(prev);
      const set = (k: string, v: string | undefined) => (v ? next.set(k, v) : next.delete(k));
      for (const [k, v] of Object.entries(patch) as [keyof CatalogParams, CatalogParams[keyof CatalogParams]][]) {
        if (k === 'stock') set('stock', v ? '1' : undefined);
        else if (k === 'sort') set('sort', v === 'newest' ? undefined : String(v));
        else if (k === 'page') set('page', Number(v) > 1 ? String(v) : undefined);
        else set(k, v === undefined || v === '' ? undefined : String(v).trim());
      }
      if (!('page' in patch)) next.delete('page');
      return next;
    }, { replace: opts.replace });
  }, [setSp]);

  // Clears the filters but keeps the shopper's chosen sort.
  const clearAll = useCallback(() => setSp((prev) => {
    const next = new URLSearchParams();
    const sort = prev.get('sort');
    if (sort) next.set('sort', sort);
    return next;
  }), [setSp]);
  const activeCount = (params.q ? 1 : 0) + (params.cat ? 1 : 0) + (params.min !== undefined || params.max !== undefined ? 1 : 0) + (params.stock ? 1 : 0);

  return { params, update, clearAll, activeCount };
}
