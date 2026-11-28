import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Menu, X, ChevronDown, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { useDemo } from './demo-provider';
import { categories, products } from '@/lib/circura/catalogue';
import logo from '@/assets/circura-logo.webp';

const navigation = [
  { label: 'Home', to: '/' }, { label: 'Return waste', to: '/return-waste' }, { label: 'Shop medicines', to: '/shop' }, { label: 'Eco Wallet', to: '/eco-wallet' }, { label: 'My account', to: '/account' }, { label: 'Help and support', to: '/help' },
] as const;

export function Wordmark({ className = 'nav__logo' }: { className?: string }) {
  return <Link to="/" className={className} aria-label="Circura home"><img src={logo} alt="Circura" width={473} height={112}/></Link>;
}

// the desktop bar keeps four destinations; Home is the logo and My account sits with the cart on the right
const barLinks = navigation.filter(l => l.to !== '/' && l.to !== '/account');

function ShopPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <div id="shop-categories" className="mega" data-open={open} hidden={!open}>
    <div className="mega__inner">
      {categories.map(category => <Link key={category} to="/shop" search={{ category }} className="mega__link" onClick={onClose}>{category}<span>{products.filter(p => p.category === category).length} products</span></Link>)}
      <Link to="/shop" className="mega__link mega__link--all" onClick={onClose}>All medicines and essentials<span>{products.length} products</span></Link>
    </div>
  </div>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);       // the mobile sheet
  const [mega, setMega] = useState<null | 'hover' | 'click'>(null); // the shop categories panel, and what opened it
  const megaOpen = mega !== null;
  const { state, dispatch, ready } = useDemo();
  const navigate = useNavigate();
  const firstName = state.session.name.trim().split(/\s+/)[0] || 'Account';
  const count = state.cart.reduce((sum, l) => sum + l.quantity, 0);
  const pathname = useLocation({ select: l => l.pathname });
  const toggleRef = useRef<HTMLButtonElement>(null);
  const megaRef = useRef<HTMLDivElement>(null);
  const megaButtonRef = useRef<HTMLButtonElement>(null);

  // close both on navigation
  useEffect(() => { setOpen(false); setMega(null); }, [pathname]);

  // on Home the bar sits on the hero's own ground until the page moves
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const overHero = pathname === '/' && !scrolled && !open && !megaOpen;

  // the sheet: the page behind is inert, focus moves into it and back to the toggle, Escape or a wide screen closes it
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('menu-open', open);
    const behind = [document.getElementById('main-content'), document.querySelector('footer')].filter(Boolean) as HTMLElement[];
    behind.forEach(el => { el.inert = open; });
    if (!open) return;
    document.querySelector<HTMLElement>('#mobile-navigation a')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); } };
    const wide = window.matchMedia('(min-width: 1200px)');
    const onWide = () => { if (wide.matches) setOpen(false); };
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => { document.removeEventListener('keydown', onKey); wide.removeEventListener('change', onWide); behind.forEach(el => { el.inert = false; }); };
  }, [open]);

  // the categories panel: hover opens it and leaving closes it; a click on the chevron keeps it open until the next click, Escape or a click outside
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMega(null); megaButtonRef.current?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!megaRef.current?.contains(e.target as Node)) setMega(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [megaOpen]);

  return <header className={`nav${overHero ? ' nav--over' : ''}`}>
    <div className="wrap nav__bar">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="nav__brand"><Wordmark/><span className="nav__tag">Prototype</span></div>
      <nav className="nav__links" aria-label="Main">
        {barLinks.map(link => link.to === '/shop'
          ? <div className="nav__item nav__item--mega" key={link.to} ref={megaRef} onMouseEnter={() => setMega(m => m ?? 'hover')} onMouseLeave={() => setMega(m => m === 'hover' ? null : m)}>
              <Link to={link.to} className="nav__link">{link.label}</Link>
              <button type="button" ref={megaButtonRef} className="nav__more" aria-expanded={megaOpen} aria-controls="shop-categories" aria-label="Medicine categories" onClick={() => setMega(m => m === 'click' ? null : 'click')}><ChevronDown size={16} strokeWidth={2}/></button>
              <ShopPanel open={megaOpen} onClose={() => setMega(null)}/>
            </div>
          : <div className="nav__item" key={link.to}><Link to={link.to} className="nav__link" activeOptions={{ exact: link.to === '/' }}>{link.label}</Link></div>)}
      </nav>
      <div className="nav__actions">
        {ready && (state.session.signedIn
          ? <Link to="/account" className="nav__login" aria-label={`Signed in as ${firstName}, open my account`}><UserRound size={18} strokeWidth={1.7}/><span>{firstName}</span></Link>
          : <Link to="/login" className="nav__login">Log in</Link>)}
        <span className="nav__divider" aria-hidden="true"/>
        <Link to="/cart" className="nav__icon" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}><ShoppingBag size={22} strokeWidth={1.7}/>{count > 0 && <span className="nav__count">{count}</span>}</Link>
        <button type="button" ref={toggleRef} className="nav__icon nav__toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X size={24}/> : <Menu size={24}/>}</button>
      </div>
    </div>
    <nav id="mobile-navigation" className="nav__sheet" aria-label="Menu" hidden={!open}>
      {navigation.map(link => <Link key={link.to} to={link.to} className="nav__sheet-link" activeOptions={{ exact: link.to === '/' }} onClick={() => setOpen(false)}>{link.label}</Link>)}
      <Link to="/cart" className="nav__sheet-link" onClick={() => setOpen(false)}>Cart{count > 0 ? ` (${count})` : ''}</Link>
      {ready && (state.session.signedIn
        ? <><Link to="/account" className="nav__sheet-link" onClick={() => setOpen(false)}>Signed in as {firstName}</Link>
            <button type="button" className="nav__sheet-link" onClick={() => { dispatch({ type: 'sign-out' }); setOpen(false); toast.success('You are signed out.'); void navigate({ to: '/' }); }}>Sign out</button></>
        : <Link to="/login" className="nav__sheet-link" onClick={() => setOpen(false)}>Log in</Link>)}
    </nav>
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
        <p>Order your medicines, add a waste return at checkout, and hand the rider your empty packs and sealed expired tablets between 9 am and 6 pm.</p>
        <Link to="/shop" className="btn btn--primary">Shop medicines</Link>
      </div>
      <FooterLinks/>
    </div>
  </footer>;
}
