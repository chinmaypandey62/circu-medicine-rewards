import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageIntro, DemoNotice, ProductCard, EmptyState } from '@/components/circura/shared';
import { categories, filterProducts } from '@/lib/circura/catalogue';
import { pageHead } from '@/lib/circura/metadata';
export const Route = createFileRoute('/shop')({
  validateSearch: (search: Record<string, unknown>): { q?: string; category?: string } => ({ ...(typeof search['q'] === 'string' ? { q: search['q'] } : {}), ...(typeof search['category'] === 'string' ? { category: search['category'] } : {}) }),
  head: () => pageHead('Shop sample medicines', 'Browse fictional CIRCURA medicines and wellness essentials. Search and filter the sample catalogue; all purchases are simulated.'), component: Shop,
});
function Shop() {
  const { q = '', category = '' } = Route.useSearch();
  const [sort, setSort] = useState('featured');
  const [rx, setRx] = useState(false);
  const navigate = useNavigate();
  const results = filterProducts(q, category, rx).sort((a,b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0);
  return <><PageIntro eyebrow="THOUGHTFUL CARE, EVERY DAY" title="Shop medicines & essentials">A carefully considered sample collection for your circle of care.</PageIntro><div className="container-site page-content"><DemoNotice>These are fictional products, not real medicines. No medical claims, recommendations, or dosage advice are provided.</DemoNotice><form className="medicine-search mt-6" onSubmit={e => e.preventDefault()}><Search size={20} className="text-sage"/><input aria-label="Search catalogue" placeholder="Search sample medicines or categories" value={q} onChange={e => void navigate({ to: '/shop', search: { q: e.target.value, category }, replace: true })}/>{q && <Button type="button" variant="ghost" size="sm" onClick={() => void navigate({ to: '/shop', search: { category }, replace: true })}>Clear</Button>}</form><div className="shop-layout"><aside className="filter-panel" aria-label="Catalogue filters"><h2 className="flex items-center gap-2"><SlidersHorizontal size={16}/>Categories</h2>{['All categories', ...categories].map(c => <Button variant="ghost" className="filter-option" data-active={c === (category || 'All categories')} key={c} onClick={() => void navigate({ to: '/shop', search: { q, category: c === 'All categories' ? '' : c } })}>{c}</Button>)}<label className="check-label mt-5"><input type="checkbox" checked={rx} onChange={e => setRx(e.target.checked)}/>Prescription samples only</label></aside><section><div className="catalogue-toolbar"><span aria-live="polite">{results.length} sample products{category && ` · ${category}`}</span><label className="flex items-center gap-2">Sort by<select className="field !w-auto !py-2" aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>{results.length ? <div className="product-grid shop-products">{results.map(p => <ProductCard key={p.id} product={p}/>)}</div> : <EmptyState title="No matches in this circle" action={<Button onClick={() => { setRx(false); void navigate({ to: '/shop', search: {} }); }}>Clear filters<ArrowRight size={15}/></Button>}>Try another product name or choose a different category.</EmptyState>}</section></div></div></>;
}
