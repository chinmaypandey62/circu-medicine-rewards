import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ShoppingBag, UserRound, Menu, X, Leaf, ArrowUpRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDemo } from './demo-provider';
const navigation = [
  { label: 'Home', to: '/' }, { label: 'Return Waste', to: '/return-waste' }, { label: 'Shop Medicines', to: '/shop' }, { label: 'Eco Wallet', to: '/eco-wallet' }, { label: 'My Account', to: '/account' }, { label: 'Help & Support', to: '/help' },
] as const;
export function Wordmark() {
  return <Link to="/" aria-label="CIRCURA home" className="shrink-0"><div className="wordmark">CIRCURA<span className="text-sage">.</span></div><div className="wordmark-caption">CARE COMES FULL CIRCLE</div></Link>;
}
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { state } = useDemo();
  const count = state.cart.reduce((sum,l) => sum + l.quantity, 0);
  return <><div className="demo-strip">A little care for you. A little care for the planet. <span className="mx-2">·</span> <strong>Interactive demo — no real orders or pickups</strong></div><header className="site-header"><div className="container-site header-inner"><Wordmark/><nav className="desktop-nav" aria-label="Main navigation">{navigation.map(link => <Link key={link.to} to={link.to} className="nav-link" activeOptions={{ exact: link.to === '/' }}>{link.label}</Link>)}</nav><div className="header-actions"><Button asChild size="icon" variant="ghost" aria-label="My demo account"><Link to="/account"><UserRound size={19}/></Link></Button><Button asChild size="icon" variant="ghost" className="cart-control" aria-label={`Cart, ${count} items`}><Link to="/cart"><ShoppingBag size={20}/>{count > 0 && <span className="cart-count">{count}</span>}</Link></Button><Button size="icon" variant="ghost" className="mobile-menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</Button></div></div>{open && <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">{navigation.map(link => <Link key={link.to} to={link.to} className="nav-link" activeOptions={{ exact: link.to === '/' }} onClick={() => setOpen(false)}>{link.label}</Link>)}</nav>}</header></>;
}
export function SiteFooter() {
  return <footer className="site-footer"><div className="container-site"><div className="footer-grid"><div><Wordmark/><p className="mt-5 max-w-64">Thoughtful healthcare. Responsible returns.<br/>A healthier circle for everyone.</p><div className="mt-4 flex items-center gap-2 text-xs text-primary"><Leaf size={15}/>Rooted in care. Designed for tomorrow.</div></div><div><h3>Explore CIRCURA</h3><Link to="/shop">Shop medicines</Link><Link to="/return-waste">Return medicine waste</Link><Link to="/eco-wallet">Eco Wallet</Link></div><div><h3>Here to help</h3><Link to="/account">My account</Link><Link to="/help">FAQs & guidance</Link><Link to="/help">Contact us <ArrowUpRight className="inline" size={12}/></Link></div><div><h3>Care, without compromise.</h3><p>Fictional products. Simulated services.<br/>A customer-experience prototype for India.</p><Link to="/help"><Mail className="inline mr-2" size={13}/>Demo support</Link></div></div><div className="footer-bottom"><span>© 2026 CIRCURA. Care comes full circle.</span><span>Prototype only · Not a licensed pharmacy · No medical advice</span></div></div></footer>;
}
