import { createFileRoute, Link } from '@tanstack/react-router';
import { CheckCircle2 } from 'lucide-react';
import { PageIntro, DemoNotice, EmptyState, ShopLink } from '@/components/circura/shared';
import { useDemo } from '@/components/circura/demo-provider';
import { money, productById } from '@/lib/circura/catalogue';
import { RETURN_POINTS } from '@/lib/circura/state';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/order/$orderId')({ head: () => pageHead('Order confirmed', 'Your CIRCURA order is confirmed. Payments, delivery and collection are simulated.'), component: OrderConfirmation });

function OrderConfirmation() {
  const { orderId } = Route.useParams();
  const { state, ready } = useDemo();
  const order = state.orders.find(o => o.id === orderId);
  if (!ready) return <><PageIntro eyebrow="ORDER" title="Your order"/><div className="container-site page-content"><p aria-live="polite">Loading your order…</p></div></>;
  if (!order) return <><PageIntro eyebrow="ORDER" title="Your order"/><div className="container-site page-content"><EmptyState title="We cannot find this order" action={<ShopLink>Shop medicines</ShopLink>}>Check the order number, or look in your account for orders placed in this browser.</EmptyState></div></>;
  const wasteReturn = state.returns.find(r => r.id === order.returnId);
  return <div className="container-site page-content"><div className="confirmation order-confirmation">
    <div className="confirmation-icon"><CheckCircle2 size={36}/></div>
    <p className="eyebrow">ORDER CONFIRMED</p>
    <h1>Thank you for your order</h1>
    <p className="confirmation-id" aria-live="polite">Order number <strong>{order.id}</strong> · {order.date}</p>
    <DemoNotice>No payment was taken and nothing will be delivered or collected.</DemoNotice>
    <div className="confirmation-body">
      <section aria-labelledby="order-items-title"><h2 id="order-items-title">Items</h2>
        {order.items.map(line => { const product = productById(line.productId); return <div className="summary-line" key={line.productId}><span>{product?.name ?? line.productId} × {line.quantity}</span><span>{money((product?.price ?? 0) * line.quantity)}</span></div>; })}
        <div className="summary-line"><span>Delivery</span><span>{order.shipping ? money(order.shipping) : 'Free'}</span></div>
        {order.redeemed > 0 && <div className="summary-line"><span>Eco points</span><span>−{money(order.redeemed)}</span></div>}
        <div className="summary-line summary-total"><span>Total</span><span>{money(order.total)}</span></div>
        <p className="section-note">Payment method: {order.payment}.</p>
      </section>
      <section aria-labelledby="order-address-title"><h2 id="order-address-title">Delivery address</h2>
        <p>{order.address.name}<br/>{order.address.line}, {order.address.city} – {order.address.pincode}<br/>{order.address.phone}</p>
        {order.prescription && <p className="section-note">Prescription file: {order.prescription}</p>}
      </section>
      {wasteReturn && <section aria-labelledby="order-return-title"><h2 id="order-return-title">Waste return</h2>
        <p>Return number <strong>{wasteReturn.id}</strong></p>
        <p>{wasteReturn.slot}</p>
        <p>{wasteReturn.types.join(', ')}</p>
        <p className="section-note">{RETURN_POINTS} points pending until the partner verifies the bag.</p>
      </section>}
    </div>
    <div className="btn-row confirmation-actions"><Link to="/account" search={{ tab: 'orders' }} className="btn btn--primary">Track your order</Link><Link to="/shop" className="btn btn--secondary">Shop medicines</Link></div>
  </div></div>;
}
