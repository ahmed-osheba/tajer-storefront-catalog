// The storefront catalog «المتجر»: search, categories, price, stock and sort, all kept in the URL.
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { SearchX, ShieldCheck, Store as StoreIcon, Truck, Undo2 } from 'lucide-react';
import { ApiError, getJson } from '../../lib/api';
import { num, productsCount } from '../../lib/format';
import { Empty, ErrorBox } from '../../components/States';
import { ActiveFilters, CategoryChips, PriceFilter, SearchBox, SortSelect, StockSwitch } from './Filters';
import { Pagination } from './Pagination';
import { ProductCard, ProductGridSkeleton } from './ProductCard';
import { useCatalogParams } from './useCatalogParams';
import type { CatalogPage, Category, StoreInfo } from './types';

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : 'حدث خطأ غير متوقع');

export function CatalogScreen() {
  const { storeSlug = '' } = useParams();
  const { params, update, clearAll, activeCount } = useCatalogParams();
  const base = `/api/store/${encodeURIComponent(storeSlug)}`;

  const store = useQuery({ queryKey: ['store', storeSlug], queryFn: ({ signal }) => getJson<StoreInfo>(base, {}, signal), retry: (n, e) => !(e instanceof ApiError && e.status === 404) && n < 2 });
  const categories = useQuery({ queryKey: ['categories', storeSlug], queryFn: ({ signal }) => getJson<Category[]>(`${base}/categories`, {}, signal), enabled: store.isSuccess });
  const products = useQuery({
    queryKey: ['products', storeSlug, params],
    queryFn: ({ signal }) => getJson<CatalogPage>(`${base}/products`, {
      search: params.q, category: params.cat, minPrice: params.min, maxPrice: params.max,
      inStock: params.stock, sort: params.sort, page: params.page, pageSize: 12,
    }, signal),
    enabled: store.isSuccess,
    placeholderData: keepPreviousData, // keep the grid on screen while the next filter loads
    retry: false,
  });

  useEffect(() => { if (store.data) document.title = `${store.data.name} · تاجر`; }, [store.data]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [params.page]);

  if (store.error) {
    const notFound = store.error instanceof ApiError && store.error.status === 404;
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        {notFound
          ? <Empty icon={StoreIcon} title="لم نجد هذا المتجر" description="تأكد من الرابط وحاول مرة أخرى." />
          : <ErrorBox message={errorText(store.error)} onRetry={() => store.refetch()} />}
      </div>
    );
  }

  const info = store.data;
  const cats = categories.data ?? [];
  const page = products.data;
  const currency = info?.currency ?? 'SAR';
  const bounds: [number, number] = info ? [Math.floor(info.priceMin / 5) * 5, Math.ceil(info.priceMax / 5) * 5] : [0, 0];

  return (
    <>
      <StoreHero info={info} categories={cats.length} />

      <div className="mx-auto max-w-7xl px-4 pb-16">
        <div className="-mt-7 flex flex-col gap-3 sm:flex-row">
          <SearchBox value={params.q} onCommit={(q) => update({ q }, { replace: true })} busy={products.isFetching && !!params.q} />
          <SortSelect value={params.sort} onChange={(sort) => update({ sort })} />
        </div>

        <div className="mt-5">
          {categories.isLoading ? <div className="flex gap-2">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-9 w-28 rounded-full" />)}</div>
            : <CategoryChips categories={cats} active={params.cat} total={info?.productCount ?? 0} onPick={(cat) => update({ cat })} />}
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[264px_1fr]">
          <aside className="space-y-3 lg:sticky lg:top-4">
            {info && <PriceFilter bounds={bounds} min={params.min} max={params.max} currency={currency}
              onCommit={(min, max) => update({ min, max }, { replace: true })} />}
            <StockSwitch on={params.stock} onChange={(stock) => update({ stock })} />
            {activeCount > 0 && <button className="btn-soft w-full" onClick={clearAll}>مسح كل التصفيات ({num(activeCount)})</button>}
          </aside>

          <section>
            <div className="mb-4 flex min-h-8 flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold" aria-live="polite">
                {page ? productsCount(page.total) : <span className="skeleton inline-block h-6 w-28 align-middle" />}
                {page && params.cat && <span className="ms-2 text-sm font-medium text-muted">في {cats.find((c) => c.slug === params.cat)?.name}</span>}
              </h2>
              <ActiveFilters params={params} categories={cats} currency={currency} update={(p) => update(p)} clearAll={clearAll} />
            </div>

            {products.error ? <ErrorBox message={errorText(products.error)} onRetry={() => products.refetch()} />
              : !page ? <ProductGridSkeleton />
              : page.items.length === 0 ? (
                <Empty icon={SearchX} title="لا توجد منتجات مطابقة"
                  description={params.page > 1 && page.total > 0 ? 'هذه الصفحة فارغة، ارجع إلى الصفحة الأولى.' : 'جرّب كلمة أخرى، أو وسّع نطاق السعر، أو أزل بعض التصفيات.'}>
                  {params.page > 1 && page.total > 0
                    ? <button className="btn-primary" onClick={() => update({ page: 1 })}>الصفحة الأولى</button>
                    : activeCount > 0 && <button className="btn-primary" onClick={clearAll}>مسح كل التصفيات</button>}
                </Empty>
              ) : (
                <div className={`grid grid-cols-2 gap-4 transition-opacity sm:grid-cols-3 xl:grid-cols-4 ${products.isPlaceholderData ? 'opacity-60' : ''}`}>
                  {page.items.map((p) => <ProductCard key={p.id} p={p} currency={currency} />)}
                </div>
              )}

            {page && <Pagination page={page.page} pages={page.totalPages} total={page.total} pageSize={page.pageSize} onPage={(p) => update({ page: p })} />}
          </section>
        </div>
      </div>
    </>
  );
}

function StoreHero({ info, categories }: { info?: StoreInfo; categories: number }) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-card">
      <div className="bg-mesh absolute inset-0 opacity-90" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-14 pt-8 md:flex-row md:items-center">
        <div className="grid size-20 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-amber-500 via-orange-600 to-amber-800 text-3xl font-bold text-white shadow-[0_14px_30px_-12px_rgba(180,83,9,.6)]">
          {info ? storeInitial(info.name) : ''}
        </div>
        <div className="min-w-0 flex-1">
          {info ? (
            <>
              <span className="eyebrow">المتجر</span>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{info.name}</h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">{info.tagline}</p>
            </>
          ) : <div className="space-y-2"><div className="skeleton h-5 w-16" /><div className="skeleton h-8 w-72" /><div className="skeleton h-4 w-96 max-w-full" /></div>}
        </div>
        <dl className="flex shrink-0 gap-2">
          <Stat label="منتج" value={info ? num(info.productCount) : '—'} />
          <Stat label="أقسام" value={info ? num(categories) : '—'} />
        </dl>
      </div>
      <div className="relative border-t border-line/70 bg-card/70">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-8 gap-y-1 px-4 py-2.5 text-xs font-medium text-muted">
          <span className="flex items-center gap-1.5"><Truck className="size-4 text-brand" />شحن لجميع مدن المملكة</span>
          <span className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-brand" />دفع آمن</span>
          <span className="flex items-center gap-1.5"><Undo2 className="size-4 text-brand" />استرجاع خلال 7 أيام</span>
        </div>
      </div>
    </header>
  );
}

/** «متجر نخلة…» → «ن», «دار العود…» → «ع»: the first letter of the store's own name. */
const storeInitial = (name: string) => name.replace(/^(متجر|دار)\s+/, '').replace(/^ال/, '').charAt(0);

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-24 rounded-2xl border border-line bg-card/80 px-4 py-3 text-center backdrop-blur" style={{ boxShadow: 'var(--shadow-soft)' }}>
      <dd className="text-xl font-bold">{value}</dd>
      <dt className="text-xs text-muted">{label}</dt>
    </div>
  );
}
