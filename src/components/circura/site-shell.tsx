import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useDemo } from './demo-provider';
import { categories, products } from '@/lib/circura/catalogue';
import logo from '@/assets/circura-logo.webp';

const navigation = [
  { label: 'Home', to: '/' }, { label: 'Return waste', to: '/return-waste' }, { label: 'Shop medicines', to: '/shop' }, { label: 'Eco Wallet', to: '/eco-wallet' }, { label: 'My account', to: '/account' }, { label: 'Help and support', to: '/help' },
] as const;

export function Wordmark({ className = 'nav__logo' }: { className?: string }) {
  return <Link to="/" className={className} aria-label="Circura home"><img src={logo} alt="Circura" width={473} height={112}/></Link>;
}

function ShopPanel() {
  return <div className="mega" role="group" aria-label="Medicine categories">
    <div className="mega__inner">
      {categories.map(category => <Link key={category} to="/shop" search={{ category }} className="mega__link">{category}<span>{products.filter(p => p.category === category).length} products</span></Link>)}
      <Link to="/shop" className="mega__link mega__link--all">All medicines and essentials<span>{products.length} products</span></Link>
    </div>
  </div>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { state } = useDemo();
  const count = state.cart.reduce((sum, l) => sum + l.quantity, 0);
  useEffect(() => { document.documentElement.classList.toggle('menu-open', open); }, [open]);
  return <header className="nav">
    <div className="wrap nav__bar">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Wordmark/>
      <nav className="nav__links" aria-label="Main">
        {navigation.map(link => <div className={`nav__item${link.to === '/shop' ? ' nav__item--mega' : ''}`} key={link.to}>
          <Link to={link.to} className="nav__link" activeOptions={{ exact: link.to === '/' }}>{link.label}</Link>
          {link.to === '/shop' && <ShopPanel/>}
        </div>)}
      </nav>
      <div className="nav__actions">
        <Link to="/cart" className="nav__icon" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}><ShoppingBag size={22} strokeWidth={1.7}/>{count > 0 && <span className="nav__count">{count}</span>}</Link>
        <button type="button" className="nav__icon nav__toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X size={24}/> : <Menu size={24}/>}</button>
      </div>
    </div>
    {open && <nav id="mobile-navigation" className="nav__sheet" aria-label="Menu">
      {navigation.map(link => <Link key={link.to} to={link.to} className="nav__sheet-link" activeOptions={{ exact: link.to === '/' }} onClick={() => setOpen(false)}>{link.label}</Link>)}
      <Link to="/cart" className="nav__sheet-link" onClick={() => setOpen(false)}>Cart{count > 0 ? ` (${count})` : ''}</Link>
    </nav>}
  </header>;
}

function FooterLinks() {
  return <div className="footer__body">
    <div className="footer__cols">
      <div className="footer__brand"><Wordmark className="footer__logo"/></div>
      <div><h3>Shop</h3><ul><li><Link to="/shop">Shop medicines</Link></li><li><Link to="/cart">Cart</Link></li></ul></div>
      <div><h3>Returns and points</h3><ul><li><Link to="/return-waste">Return waste</Link></li><li><Link to="/eco-wallet">Eco Wallet</Link></li></ul></div>
      <div><h3>Help</h3><ul><li><Link to="/help">Help and support</Link></li><li><Link to="/account">My account</Link></li></ul></div>
    </div>
    <div className="footer__legal">
      <span>© 2026 Circura</span>
      <span>Prototype for usability testing: no real medicines, payments or waste pickups. Not a licensed pharmacy and no medical advice.</span>
    </div>
  </div>;
}

export function SiteFooter({ closing = false }: { closing?: boolean }) {
  if (!closing) return <footer className="footer"><div className="wrap"><FooterLinks/></div></footer>;
  return <footer className="footer closing" aria-labelledby="close-h">
    <div className="wrap">
      <div className="closing__cta">
        <h2 id="close-h">Care comes full circle.</h2>
        <p>Order your medicines, add a waste return at checkout, and hand the old ones to the rider between 9 am and 6 pm.</p>
        <Link to="/shop" className="btn btn--primary">Shop medicines</Link>
      </div>
      <FooterLinks/>
    </div>
  </footer>;
}
