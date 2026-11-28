import { Link } from '@tanstack/react-router';
import { Info, Plus, ShoppingBag, Minus, ArrowRight, CheckCircle2, Circle, PackageCheck, Truck, Recycle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useDemo } from './demo-provider';
import { money, type Product } from '@/lib/circura/catalogue';
import type { DemoOrder, WasteReturn } from '@/lib/circura/state';
import { returnSteps } from '@/lib/circura/returns';
import type { ReactNode } from 'react';

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div className="page-intro container-site fade-in"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{children && <p>{children}</p>}</div>;
}
export function DemoNotice({ children }: { children?: ReactNode }) {
  return <div className="demo-notice"><Info size={16}/><div><strong>Prototype only.</strong> {children ?? 'All products, orders, payments, collections, and rewards are simulated. No real services are provided.'}</div></div>;
}
export function ProductCard({ product }: { product: Product }) {
  const { dispatch, ready } = useDemo();
  return <article className="product-card"><Link to="/product/$productId" params={{ productId: product.id }} aria-label={`View ${product.name}`}><img className="product-image" src={product.image} alt={`${product.name} fictional sample packaging`} loading="lazy"/></Link><div className="product-body"><div className="flex justify-between items-center gap-2"><span className="product-tag">{product.category}</span>{product.rx && <span className="rx-badge">Rx</span>}</div><Link to="/product/$productId" params={{ productId: product.id }}><h3>{product.name}</h3></Link><p className="product-meta">{product.pack}</p><div className="price-row"><div className="price">{money(product.price)}<del>{money(product.mrp)}</del></div><Button size="sm" variant="outline" disabled={!ready} onClick={() => { dispatch({ type: 'add', productId: product.id }); toast.success(`${product.name} added to demo cart`); }} aria-label={`Add ${product.name} to cart`}><Plus size={14}/> Add</Button></div></div></article>;
}
export function QuantityControl({ id, quantity }: { id: string; quantity: number }) {
  const { dispatch } = useDemo();
  return <div className="quantity-control"><Button size="icon" variant="ghost" disabled={quantity <= 1} aria-label="Decrease quantity" onClick={() => dispatch({ type: 'quantity', productId: id, quantity: quantity - 1 })}><Minus size={13}/></Button><span aria-live="polite">{quantity}</span><Button size="icon" variant="ghost" disabled={quantity >= 99} aria-label="Increase quantity" onClick={() => dispatch({ type: 'quantity', productId: id, quantity: quantity + 1 })}><Plus size={13}/></Button></div>;
}
export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="empty-state"><ShoppingBag/><h2>{title}</h2><p>{children}</p>{action}</div>;
}
export function ShopLink({ children = 'Explore medicines' }: { children?: ReactNode }) {
  return <Button asChild><Link to="/shop">{children}<ArrowRight size={16}/></Link></Button>;
}
export function ReturnHistory({ entries }: { entries: WasteReturn[] }) {
  const { dispatch } = useDemo();
  if (!entries.length) return <EmptyState title="No returns yet" action={<Link to="/return-waste" className="btn btn--primary">Book a return</Link>}>Your requested collections will appear here.</EmptyState>;
  return <div>{entries.map(r => <article className="history-item" key={r.id}><div className="history-header"><div><h3 className="flex items-center gap-2"><Recycle size={17}/>{r.id}</h3><p>{r.orderId ? `With order ${r.orderId}` : 'Standalone return'} · {r.date}</p></div><span className={`status-pill ${r.status !== 'Verified' ? 'pending' : ''}`}>{r.status === 'Verified' ? 'Verified' : r.status === 'Collected' ? 'Collected, awaiting verification' : 'Scheduled'}</span></div>
    <ol className="return-timeline" aria-label={`Progress of return ${r.id}`}>{returnSteps(r.status).map(step => <li key={step.label} className={step.done ? 'done' : ''}>{step.done ? <CheckCircle2 size={16} aria-hidden="true"/> : <Circle size={16} aria-hidden="true"/>}<span>{step.label}<span className="sr-only">{step.done ? ', done' : ', not yet'}</span></span></li>)}</ol>
    <p>{r.types.join(' · ')}</p><p><strong>{r.slot}</strong></p><p>{r.address.line}, {r.address.city} – {r.address.pincode}</p>
    <div className="history-footer"><span className="history-note">{r.points} Eco points · {r.status === 'Verified' ? 'credited once to your wallet' : 'pending verification'}</span>{r.status === 'Collected' ? <button type="button" className="btn btn--secondary" onClick={() => { dispatch({ type: 'verify', id: r.id }); toast.success(`${r.points} points verified and credited once`); }}>Simulate verification</button> : r.status === 'Scheduled' && !r.orderId ? <button type="button" className="btn btn--secondary" onClick={() => { dispatch({ type: 'collect', id: r.id }); toast.success('Collection recorded. No actual pickup takes place.'); }}>Simulate collection</button> : r.status === 'Scheduled' ? <span className="history-note">Collected when order {r.orderId} is delivered</span> : <span className="history-note">Completed. No real pickup took place.</span>}</div></article>)}</div>;
}
export function OrderDetails({ order }: { order: DemoOrder }) {
  const { dispatch } = useDemo();
  return <article className="history-item"><div className="history-header"><div><h3>{order.id}</h3><p>{order.date}</p></div><span className="status-pill">Demo {order.status.toLowerCase()}</span></div><div className="order-progress"><span className="done"><CheckCircle2 size={15}/>Confirmed</span><span className={order.status === 'Delivered' ? 'done' : ''}><PackageCheck size={15}/>Prepared</span><span className={order.status === 'Delivered' ? 'done' : ''}><Truck size={15}/>Delivered</span></div><div className="mt-5 border-t border-border pt-3">{order.items.map(line => { const product = productByIdLocal(line.productId); return <div className="summary-line" key={line.productId}><span>{product?.name ?? line.productId} × {line.quantity}</span><span>{money((product?.price ?? 0) * line.quantity)}</span></div>; })}</div><p>Delivery: {order.address.name} · {order.address.line}, {order.address.city} – {order.address.pincode}</p><p>Payment: {order.payment} · simulated only</p>{order.prescription && <p>Sample prescription: {order.prescription} · demo review simulated, not clinical verification</p>}{order.returnId && <p>Waste return: {order.returnId} · collection status in Return History</p>}<div className="summary-line"><span>Demo delivery</span><span>{money(order.shipping)}</span></div>{order.redeemed > 0 && <div className="summary-line"><span>Eco points redeemed</span><span>−{money(order.redeemed)}</span></div>}<div className="summary-line summary-total"><span>Demo total</span><span>{money(order.total)}</span></div>{order.status !== 'Delivered' && <Button size="sm" variant="secondary" className="mt-5" onClick={() => { dispatch({ type: 'deliver', id: order.id }); toast.success('Demo delivery status updated. No actual delivery takes place.'); }}><Truck size={14}/>Simulate delivery</Button>}</article>;
}
import { productById as productByIdLocal } from '@/lib/circura/catalogue';
