import { createFileRoute, Link } from '@tanstack/react-router';
import { Trash2, Recycle } from 'lucide-react';
import { PageIntro, QuantityControl, EmptyState, ShopLink } from '@/components/circura/shared';
import { useDemo } from '@/components/circura/demo-provider';
import { productById, money } from '@/lib/circura/catalogue';
import { cartTotals, FREE_DELIVERY_FROM, RETURN_POINTS } from '@/lib/circura/state';
import { cartSavings, freeDeliveryGap } from '@/lib/circura/checkout';
import { pageHead } from '@/lib/circura/metadata';
export const Route = createFileRoute('/cart')({ head: () => pageHead('Your cart', 'Review your CIRCURA cart, change quantities and go to checkout. Free delivery on orders from ₹499.'), component: Cart });
function Cart() {
  const { state, dispatch, ready } = useDemo();
  const totals = cartTotals(state.cart);
  const gap = freeDeliveryGap(totals.subtotal);
  const savings = cartSavings(state.cart);
  return <>
    <PageIntro eyebrow="CART" title="Your cart">Check your items, then go to checkout.</PageIntro>
    <div className="container-site page-content cart-page">
      {!ready ? <p className="py-10" aria-live="polite">Loading your cart…</p> : !state.cart.length ? <EmptyState title="Your cart is empty" action={<ShopLink/>}>Add a medicine or essential from the shop to get started.</EmptyState> : <div className="two-column">
        <div>
          {state.cart.map(line => {
            const product = productById(line.productId);
            if (!product) return null;
            return <article className="cart-item" key={line.productId}>
              <Link to="/product/$productId" params={{ productId: product.id }} className="cart-item__media" tabIndex={-1} aria-hidden="true"><img src={product.image} alt="" width={627} height={627}/></Link>
              <div>
                <h3><Link to="/product/$productId" params={{ productId: product.id }}>{product.name}</Link></h3>
                <p className="cart-item__pack">{product.pack}{product.rx && <span className="rx-badge">Prescription required</span>}</p>
                <QuantityControl id={product.id} quantity={line.quantity}/>
              </div>
              <div className="cart-item-actions">
                <span className="cart-item__price">{money(product.price * line.quantity)}</span>
                <button type="button" className="icon-btn" aria-label={`Remove ${product.name}`} onClick={() => dispatch({ type: 'remove', productId: product.id })}><Trash2 size={18}/></button>
              </div>
            </article>;
          })}
          <Link to="/shop" className="link continue-link">Continue shopping</Link>
        </div>
        <aside className="cart-side">
        <div className="free-ship">
          <p id="free-ship-label">{gap > 0 ? `Add ${money(gap)} more for free delivery` : 'Free delivery unlocked'}</p>
          <div className="free-ship__bar" role="progressbar" aria-labelledby="free-ship-label" aria-valuemin={0} aria-valuemax={FREE_DELIVERY_FROM} aria-valuenow={Math.min(totals.subtotal, FREE_DELIVERY_FROM)}><span style={{ width: `${Math.min(100, (totals.subtotal / FREE_DELIVERY_FROM) * 100)}%` }}/></div>
        </div>
        <div className="summary-panel">
          <h2>Order summary</h2>
          <div className="summary-line"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          <div className="summary-line"><span>Delivery</span><span>{totals.shipping ? money(totals.shipping) : 'Free'}</span></div>
          <p className="summary-note">Delivery is free on orders of ₹499 or more.</p>
          <div className="summary-line summary-total"><span>Total</span><span>{money(totals.total)}</span></div>
          {savings > 0 && <p className="summary-save">You save {money(savings)}</p>}
          <Link to="/checkout" className="btn btn--primary summary-submit">Go to checkout</Link>
        </div>
        <div className="return-tip"><Recycle size={18} aria-hidden="true"/><div><p>Add a waste return at checkout and earn {RETURN_POINTS} points.</p><Link to="/return-waste" className="link">See what we collect</Link></div></div>
        </aside>
      </div>}
    </div>
  </>;
}
