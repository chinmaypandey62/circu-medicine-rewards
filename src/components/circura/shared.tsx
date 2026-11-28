import { Link } from '@tanstack/react-router';
import { Plus, ShoppingBag, Minus, CheckCircle2, Circle, PackageCheck, Truck, Recycle } from 'lucide-react';
import { toast } from 'sonner';
import { useDemo } from './demo-provider';
import { money, productById, type Product } from '@/lib/circura/catalogue';
import type { DemoOrder, WasteReturn } from '@/lib/circura/state';
import { returnAction, returnSteps } from '@/lib/circura/returns';
import type { ReactNode } from 'react';

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div className="page-intro container-site fade-in"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{children && <p>{children}</p>}</div>;
}
export function ProductCard({ product }: { product: Product }) {
  const { dispatch, ready } = useDemo();
  return <article className="card pcard">
    <Link to="/product/$productId" params={{ productId: product.id }} className="m-zoom pcard__media" tabIndex={-1} aria-hidden="true"><img src={product.image} alt="" loading="lazy" width={627} height={627}/></Link>
    <div className="pcard__body">
      <p className="pcard__tag">{product.category}{product.rx ? ' · prescription' : ''}</p>
      <h3><Link to="/product/$productId" params={{ productId: product.id }}>{product.name}</Link></h3>
      <p className="pcard__pack">{product.pack}</p>
      <div className="pcard__foot">
        <p className="pcard__price">{money(product.price)} <del>{money(product.mrp)}</del></p>
        <button type="button" className="btn btn--secondary" disabled={!ready} aria-label={`Add to cart, ${product.name}`} onClick={() => { dispatch({ type: 'add', productId: product.id }); toast.success(`${product.name} is in your cart`); }}>Add to cart</button>
      </div>
    </div>
  </article>;
}
export function QuantityControl({ id, quantity }: { id: string; quantity: number }) {
  const { dispatch } = useDemo();
  return <div className="quantity-control">
    <button type="button" disabled={quantity <= 1} aria-label="Decrease quantity" onClick={() => dispatch({ type: 'quantity', productId: id, quantity: quantity - 1 })}><Minus size={16}/></button>
    <span aria-live="polite">{quantity}</span>
    <button type="button" disabled={quantity >= 99} aria-label="Increase quantity" onClick={() => dispatch({ type: 'quantity', productId: id, quantity: quantity + 1 })}><Plus size={16}/></button>
  </div>;
}
export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="empty-state"><ShoppingBag/><h2>{title}</h2><p>{children}</p>{action}</div>;
}
export function ShopLink({ children = 'Shop medicines' }: { children?: ReactNode }) {
  return <Link to="/shop" className="btn btn--primary">{children}</Link>;
}
function ReturnAction({ entry }: { entry: WasteReturn }) {
  const { state, dispatch } = useDemo();
  switch (returnAction(entry, state.orders)) {
    case 'verify': return <button type="button" className="btn btn--secondary" onClick={() => { dispatch({ type: 'verify', id: entry.id }); toast.success(`${entry.points} points verified and credited once`); }}>Simulate verification</button>;
    case 'none': return <span className="history-note">Completed.</span>;
    case 'go-to-order': return <Link to="/account" search={{ tab: 'orders' }} className="link">Go to order {entry.orderId}</Link>;
    case 'collect': return <button type="button" className="btn btn--secondary" onClick={() => { dispatch({ type: 'collect', id: entry.id }); toast.success('Collection recorded.'); }}>Simulate collection</button>;
  }
}
export function ReturnHistory({ entries }: { entries: WasteReturn[] }) {
  if (!entries.length) return <EmptyState title="No returns yet" action={<Link to="/return-waste" className="btn btn--primary">Book a return</Link>}>Your requested collections will appear here.</EmptyState>;
  return <div>{entries.map(r => <article className="history-item" key={r.id}><div className="history-header"><div><h3 className="flex items-center gap-2"><Recycle size={17}/>{r.id}</h3><p>{r.orderId ? `With order ${r.orderId}` : 'Standalone return'} · {r.date}</p></div><span className={`status-pill ${r.status !== 'Verified' ? 'pending' : ''}`}>{r.status === 'Verified' ? 'Verified' : r.status === 'Collected' ? 'Collected, awaiting verification' : 'Scheduled'}</span></div>
    <ol className="return-timeline" aria-label={`Progress of return ${r.id}`}>{returnSteps(r.status).map(step => <li key={step.label} className={step.done ? 'done' : ''}>{step.done ? <CheckCircle2 size={16} aria-hidden="true"/> : <Circle size={16} aria-hidden="true"/>}<span>{step.label}<span className="sr-only">{step.done ? ', done' : ', not yet'}</span></span></li>)}</ol>
    <p>{r.types.join(' · ')}</p><p><strong>{r.slot}</strong></p><p>{r.address.line}, {r.address.city} – {r.address.pincode}</p>
    <div className="history-footer"><span className="history-note">{r.points} Eco points · {r.status === 'Verified' ? 'credited once to your wallet' : 'pending verification'}</span><ReturnAction entry={r}/></div></article>)}</div>;
}
const orderSteps = (status: string) => [
  { label: 'Confirmed', Icon: CheckCircle2, done: true },
  { label: 'Prepared', Icon: PackageCheck, done: status === 'Delivered' },
  { label: 'Delivered', Icon: Truck, done: status === 'Delivered' },
];
export function OrderDetails({ order }: { order: DemoOrder }) {
  const { dispatch } = useDemo();
  return <article className="history-item order-card">
    <div className="history-header"><div><h3>{order.id}</h3><p>{order.date}</p></div><span className="status-pill">{order.status}</span></div>
    <ol className="order-steps" aria-label={`Progress of order ${order.id}`}>{orderSteps(order.status).map(({ label, Icon, done }) => <li key={label} className={done ? 'done' : ''}><Icon size={16} aria-hidden="true"/><span>{label}<span className="sr-only">{done ? ', done' : ', not yet'}</span></span></li>)}</ol>
    <ul className="order-lines">{order.items.map(line => { const product = productById(line.productId); return <li className="order-line" key={line.productId}>
      {product && <img src={product.image} alt="" width={48} height={48} loading="lazy"/>}
      <span className="order-line__name">{product?.name ?? line.productId}<small>Quantity {line.quantity}</small></span>
      <span>{money((product?.price ?? 0) * line.quantity)}</span>
    </li>; })}</ul>
    <div className="order-totals">
      <div className="summary-line"><span>Delivery</span><span>{order.shipping ? money(order.shipping) : 'Free'}</span></div>
      {order.redeemed > 0 && <div className="summary-line"><span>Eco points redeemed</span><span>−{money(order.redeemed)}</span></div>}
      <div className="summary-line summary-total"><span>Total</span><span>{money(order.total)}</span></div>
    </div>
    <p>Delivery: {order.address.name} · {order.address.line}, {order.address.city} – {order.address.pincode}</p>
    <p>Payment: {order.payment}</p>
    {order.prescription && <p>Prescription: {order.prescription} · checked by our pharmacist</p>}
    {order.returnId && <p>Waste return: {order.returnId} · collection status in Return History</p>}
    {order.status !== 'Delivered' && <div className="history-footer"><button type="button" className="btn btn--secondary" onClick={() => { dispatch({ type: 'deliver', id: order.id }); toast.success('Delivery status updated.'); }}><Truck size={16}/>Simulate delivery</button></div>}
  </article>;
}
