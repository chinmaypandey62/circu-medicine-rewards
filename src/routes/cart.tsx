import { createFileRoute, Link } from '@tanstack/react-router';
import { Trash2, Recycle } from 'lucide-react';
import { PageIntro, DemoNotice, QuantityControl, EmptyState, ShopLink } from '@/components/circura/shared';
import { useDemo } from '@/components/circura/demo-provider';
import { productById, money } from '@/lib/circura/catalogue';
import { cartTotals } from '@/lib/circura/state';
import { pageHead } from '@/lib/circura/metadata';
export const Route = createFileRoute('/cart')({ head: () => pageHead('Your cart', 'Review your CIRCURA cart, change quantities and go to checkout. This is a prototype: no payment is taken and nothing is delivered.'), component: Cart });
function Cart() {
  const { state, dispatch, ready } = useDemo();
  const totals = cartTotals(state.cart);
  return <>
    <PageIntro eyebrow="CART" title="Your cart">Check your items, then go to checkout.</PageIntro>
    <div className="container-site page-content">
      <DemoNotice>No medicines are purchased and no payment is collected.</DemoNotice>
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
        <aside className="summary-panel">
          <h2>Order summary</h2>
          <div className="summary-line"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          <div className="summary-line"><span>Delivery</span><span>{totals.shipping ? money(totals.shipping) : 'Free'}</span></div>
          <p className="summary-note">Delivery is free on orders of ₹499 or more.</p>
          <div className="summary-line summary-total"><span>Total</span><span>{money(totals.total)}</span></div>
          <Link to="/checkout" className="btn btn--primary summary-submit">Go to checkout</Link>
          <p className="summary-note summary-note--center">No real payment or delivery</p>
          <div className="summary-return"><Recycle size={18}/>Add a waste return at checkout and earn Eco points.</div>
        </aside>
      </div>}
    </div>
  </>;
}
