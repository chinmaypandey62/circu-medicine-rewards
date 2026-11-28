import { useEffect, useRef, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Check, Minus, Plus, ShieldCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, ProductCard, ShopLink } from '@/components/circura/shared';
import { useDemo } from '@/components/circura/demo-provider';
import { productById, products, money } from '@/lib/circura/catalogue';
import { RETURN_POINTS } from '@/lib/circura/state';
import { productDeliveryGap } from '@/lib/circura/checkout';
import { pageHead } from '@/lib/circura/metadata';
export const Route = createFileRoute('/product/$productId')({
  head: ({ params }) => {
    const product = productById(params.productId);
    return product ? pageHead(product.name, `${product.name}, ${product.pack}. ${product.description}`) : pageHead('Product unavailable', 'This product is unavailable. Browse the rest of the catalogue.');
  },
  component: ProductDetail,
});
function ProductDetail() {
  const { productId } = Route.useParams();
  const product = productById(productId);
  const { state, dispatch, ready } = useDemo();
  const [quantity, setQuantity] = useState(1);
  const [pinned, setPinned] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setQuantity(1), [productId]);
  useEffect(() => {
    const button = addRef.current;
    if (!button || typeof IntersectionObserver === 'undefined') return;
    // The bar shows once the main button has scrolled up out of view. The watched area runs from the top of the
    // screen to far below it, so a button below the fold counts as in view, and a fast jump still fires.
    const observer = new IntersectionObserver(([entry]) => setPinned(!!entry && !entry.isIntersecting), { rootMargin: '0px 0px 100000px 0px' });
    observer.observe(button);
    return () => observer.disconnect();
  }, [productId]);
  if (!product) return <div className="container-site page-content"><EmptyState title="This product is unavailable" action={<ShopLink/>}>Browse the rest of the catalogue.</EmptyState></div>;
  const discount = Math.round((1 - product.price / product.mrp) * 100);
  const needed = productDeliveryGap(state.cart, product.id, quantity);
  const sameCategory = products.filter(p => p.category === product.category && p.id !== product.id);
  const related = (sameCategory.length ? sameCategory : products.filter(p => p.id !== product.id)).slice(0, 3);
  const addToCart = () => { dispatch({ type: 'add', productId: product.id, quantity }); toast.success(`${product.name} is in your cart`); };
  return <div className="container-site section-space page-content product-page" data-pinned={pinned}>
    <nav aria-label="Breadcrumb" className="product-crumbs">
      <ol>
        <li><Link to="/" className="link">Home</Link></li>
        <li><Link to="/shop" className="link">Shop medicines</Link></li>
        <li><Link to="/shop" search={{ category: product.category }} className="link">{product.category}</Link></li>
      </ol>
    </nav>
    <div className="product-detail-grid">
      <div className="product-detail__media"><img src={product.image} alt={`${product.name} packaging`} width={627} height={627}/></div>
      <div>
        <div className="eyebrow">{product.category}</div>
        <h1 className="detail-title">{product.name}</h1>
        <p className="detail-pack">{product.pack}</p>
        <p className="detail-price">{money(product.price)} <del>{money(product.mrp)}</del></p>
        <p className="product-save"><strong>{discount}% off</strong> · You save {money(product.mrp - product.price)}</p>
        <p className="detail-description">{product.description}</p>
        {product.rx && <div className="demo-notice detail-rx"><ShieldCheck size={17}/><div><strong>Prescription required.</strong> Upload your prescription at checkout. Our pharmacist checks it before the order is dispatched.</div></div>}
        <div className="product-buy">
          <div className="product-quantity">
            <span className="field-label" id="product-quantity-label">Quantity</span>
            <div className="quantity-control" role="group" aria-labelledby="product-quantity-label">
              <button type="button" aria-disabled={quantity <= 1} aria-label="Decrease quantity" onClick={() => { if (quantity > 1) setQuantity(quantity - 1); }}><Minus size={16}/></button>
              <span aria-live="polite">{quantity}</span>
              <button type="button" aria-disabled={quantity >= 10} aria-label="Increase quantity" onClick={() => { if (quantity < 10) setQuantity(quantity + 1); }}><Plus size={16}/></button>
            </div>
          </div>
          <button type="button" ref={addRef} className="btn btn--primary" disabled={!ready} onClick={addToCart}>Add to cart</button>
          <Link to="/cart" className="btn btn--secondary">View cart</Link>
        </div>
        {ready && <p className="product-delivery">{needed <= 0 ? 'Free delivery on this order' : `Add ${money(needed)} more for free delivery`}</p>}
      </div>
    </div>
    <div className="product-info">
      <section aria-labelledby="product-details-title">
        <h2 id="product-details-title">Details</h2>
        <dl className="product-facts">
          <div><dt>Form</dt><dd>{product.form}</dd></div>
          <div><dt>Pack size</dt><dd>{product.pack}</dd></div>
          <div><dt>Prescription</dt><dd>{product.rx ? 'Needed' : 'Not needed'}</dd></div>
          <div><dt>Storage</dt><dd>{product.storage}</dd></div>
          <div><dt>How to use</dt><dd>Use as directed on the label or by your doctor.</dd></div>
        </dl>
      </section>
      <section aria-labelledby="product-finished-title" className="product-finished">
        <h2 id="product-finished-title">When it's finished</h2>
        <ul className="finished-list">
          {product.returnParts.map(part => <li key={part.part} className="finished-row">
            <strong>{part.part}</strong>
            <span className="finished-mark" data-collected={part.collected}>{part.collected ? <Check size={15} aria-hidden="true"/> : <X size={15} aria-hidden="true"/>}{part.collected ? 'Collected' : 'Not collected'}</span>
            <p>{part.note}</p>
          </li>)}
        </ul>
        <p className="finished-points">Add a waste return at checkout and earn {RETURN_POINTS} points once our partner checks the bag. <Link to="/return-waste" className="link">Plan a waste return</Link></p>
      </section>
    </div>
    <section aria-labelledby="product-related-title" className="product-related">
      <h2 id="product-related-title">{sameCategory.length ? `More in ${product.category}` : 'You may also need'}</h2>
      <div className="pcards">{related.map(p => <ProductCard key={p.id} product={p}/>)}</div>
    </section>
    <div className="product-bar" aria-hidden={!pinned}>
      <p className="product-bar__price">{money(product.price * quantity)}</p>
      <button type="button" className="btn btn--primary" tabIndex={pinned ? 0 : -1} disabled={!ready} onClick={addToCart}>Add to cart</button>
    </div>
  </div>;
}
