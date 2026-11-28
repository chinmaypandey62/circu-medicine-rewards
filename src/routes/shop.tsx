import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { PageIntro, DemoNotice, ProductCard, EmptyState } from '@/components/circura/shared';
import { categories, filterProducts } from '@/lib/circura/catalogue';
import { pageHead } from '@/lib/circura/metadata';
export const Route = createFileRoute('/shop')({
  validateSearch: (search: Record<string, unknown>): { q?: string; category?: string } => ({ ...(typeof search['q'] === 'string' ? { q: search['q'] } : {}), ...(typeof search['category'] === 'string' ? { category: search['category'] } : {}) }),
  head: () => pageHead('Shop medicines', 'Browse CIRCURA medicines and wellness essentials by name or category. This is a prototype: every product is fictional and no order is real.'), component: Shop,
});
function Shop() {
  const { q = '', category = '' } = Route.useSearch();
  const [sort, setSort] = useState('featured');
  const [rx, setRx] = useState(false);
  const navigate = useNavigate();
  const results = filterProducts(q, category, rx).sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0);
  const clearFilters = () => { setRx(false); void navigate({ to: '/shop', search: {} }); };
  return <>
    <PageIntro eyebrow="SHOP" title="Shop medicines and essentials">Search by name or choose a category.</PageIntro>
    <div className="container-site page-content">
      <DemoNotice>These are fictional products, not real medicines. No medical claims, recommendations, or dosage advice are provided.</DemoNotice>
      <form className="shop-search" role="search" onSubmit={e => e.preventDefault()}>
        <label className="field-label" htmlFor="shop-search">Search the catalogue</label>
        <div className="shop-search__row">
          <input id="shop-search" type="search" placeholder="Medicine name or category" value={q} onChange={e => void navigate({ to: '/shop', search: { q: e.target.value, category }, replace: true })}/>
          {q && <button type="button" className="btn btn--secondary" onClick={() => void navigate({ to: '/shop', search: { category }, replace: true })}>Clear search</button>}
        </div>
      </form>
      <div className="shop-layout">
        <aside className="filter-panel" aria-label="Catalogue filters">
          <h2 className="flex items-center gap-2"><SlidersHorizontal size={16}/>Categories</h2>
          {['All categories', ...categories].map(c => <button type="button" className="filter-option" data-active={c === (category || 'All categories')} aria-pressed={c === (category || 'All categories')} key={c} onClick={() => void navigate({ to: '/shop', search: { q, category: c === 'All categories' ? '' : c } })}>{c}</button>)}
          <label className="check-label filter-rx"><input type="checkbox" checked={rx} onChange={e => setRx(e.target.checked)}/>Prescription medicines only</label>
        </aside>
        <section aria-label="Products">
          <div className="catalogue-toolbar">
            <span aria-live="polite">{results.length} {results.length === 1 ? 'product' : 'products'}{category && ` in ${category}`}</span>
            <label className="catalogue-sort">Sort by<select className="field" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>
          </div>
          {results.length ? <div className="pcards shop-products">{results.map(p => <ProductCard key={p.id} product={p}/>)}</div> : <EmptyState title="No products match" action={<button type="button" className="btn btn--primary" onClick={clearFilters}>Clear filters</button>}>Try another product name or choose a different category.</EmptyState>}
        </section>
      </div>
    </div>
  </>;
}
