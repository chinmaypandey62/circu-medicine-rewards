/*
  Home, built with the taste-skill (design-taste-frontend 2.5).
  kind: product (page type product, site-kind other): an online pharmacy selling goods, plus doorstep take-back.
  deal: hero photo (film dealt first: no film; product dealt next: the packaging fills half the frame, so dealt again);
        palette: the client's own brand colours from the deck (forest, sage, mist, ivory, amber) via start.mjs brand;
        type: Onest (third pairing dealt for product: Bricolage's narrow ink-trapped letters and Archivo's wide technical
        ones both clash with the logo's round geometric wordmark); nav-mega; footer-columns;
        close-photo dealt, no unused photograph left, so close-type; rhythm dark-band; buttons block; mark: the client's logo.
  moment: word-highlight in #how (the one statement the page stands on: what happens to the returned bag).
  pictures: never cropped top or bottom. The hero photograph stands at full height on the right over a ground
        sampled from its own wall and table; product shots stay square.
  screens at 1440x900: hero 1, shop 1, how 1 (moment), returns 1, wallet 1, closing footer 1.
*/
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useDemo } from '@/components/circura/demo-provider';
import { productById, categories, money, wasteTypes, excludedItems, type Product } from '@/lib/circura/catalogue';
import { pendingPoints, RETURN_POINTS } from '@/lib/circura/state';
import { pageHead } from '@/lib/circura/metadata';
import { kitImport } from '@/lib/circura/kit';
import hero from '@/assets/circura-care.webp';

export const Route = createFileRoute('/')({
  head: () => pageHead('Online pharmacy with medicine take-back', 'Order medicines for your home, hand the rider empty medicine packs and sealed expired tablets when the order arrives, and earn Eco points for every verified return.'),
  component: Home,
});

const featured = ['everyday-care', 'daily-wellness', 'first-aid-kit', 'gentle-skin'].map(id => productById(id)).filter((p): p is Product => Boolean(p));
const slotTimes = ['9 am – 12 pm', '12 pm – 3 pm', '3 pm – 6 pm'];

function HomeCard({ product }: { product: Product }) {
  const { dispatch, ready } = useDemo();
  return <article className="card pcard">
    <Link to="/product/$productId" params={{ productId: product.id }} className="m-zoom pcard__media" tabIndex={-1} aria-hidden="true"><img src={product.image} alt="" loading="lazy" width={627} height={627}/></Link>
    <div className="pcard__body">
      <p className="pcard__tag">{product.category}{product.rx ? ' · prescription' : ''}</p>
      <h3><Link to="/product/$productId" params={{ productId: product.id }}>{product.name}</Link></h3>
      <div className="pcard__foot">
        <p className="pcard__price">{money(product.price)} <del>{money(product.mrp)}</del></p>
        <button type="button" className="btn btn--secondary" disabled={!ready} aria-label={`Add ${product.name} to cart`} onClick={() => { dispatch({ type: 'add', productId: product.id }); toast.success(`${product.name} is in your cart`); }}>Add to cart</button>
      </div>
    </div>
  </article>;
}

/* the checkout's return step, drawn as the page's visual for #returns (read-only, no controls) */
function ReturnStep() {
  return <div className="mock" data-visual role="img" aria-label={`The checkout step for a waste return: ${wasteTypes.length} item types ticked, the 12 pm to 3 pm slot chosen, ${RETURN_POINTS} points pending until the bag is checked`}>
    <div className="mock__head"><span>Waste return</span><span className="mock__switch">Added to this delivery</span></div>
    <p className="mock__label">What is in the bag</p>
    <ul className="mock__items">{wasteTypes.map(t => <li key={t}><span className="mock__tick"/>{t}</li>)}</ul>
    <p className="mock__label">Collection slot, the day it arrives</p>
    <div className="mock__slots">{slotTimes.map((s, i) => <span key={s} className={i === 1 ? 'is-on' : undefined}>{s}</span>)}</div>
    <p className="mock__check"><span className="mock__tick"/>Packed in a closed bag, away from children</p>
    <div className="mock__foot"><strong>+{RETURN_POINTS} points</strong><span>pending until our partner checks the bag</span></div>
  </div>;
}

function WalletPanel() {
  const { state, ready } = useDemo();
  const signedIn = ready && state.session.signedIn;
  const rows = state.transactions.slice(0, 3);
  const usable = Math.min(signedIn ? state.available : 100, 100, Math.floor(500 * 0.2)); // the redemption rule in cartTotals
  return <div className="wallet mock" data-visual role="region" aria-label="Your Eco Wallet">
    <div className="wallet__head"><span>Eco Wallet</span><Link to="/eco-wallet" className="link">Open wallet</Link></div>
    {signedIn ? <>
      <dl className="wallet__balances">
        <div><dt>Available</dt><dd>{state.available}</dd></div>
        <div className="is-pending"><dt>Pending</dt><dd>{pendingPoints(state)}</dd></div>
        <div><dt>Redeemed</dt><dd>{state.redeemed}</dd></div>
      </dl>
      <ul className="wallet__rows">
        {rows.map(t => <li key={t.id}><span className="wallet__what">{t.title}</span><span className="wallet__pts">{t.points > 0 ? `+${t.points}` : t.points}</span><span className={`wallet__pill is-${t.status.toLowerCase()}`}>{t.status}</span></li>)}
      </ul>
    </> : <p className="wallet__next">Log in to see your points. <Link to="/login" className="link">Log in</Link></p>}
    <p className="wallet__next">On a ₹500 order, <strong>{usable} points</strong> take {money(usable)} off. You pay {money(500 - usable)}.</p>
  </div>;
}

function Home() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  // the dealt moment, mounted from the kit's loader exactly as moments.md says (no script of our own)
  useEffect(() => {
    type Moments = { mountAll: (r: Element) => unknown; unmountAll: (r: Element) => void };
    const root = document.getElementById('main-content');
    let mod: Moments | null = null;
    let gone = false;
    void kitImport<Moments>('/assets/moments/moments.js').then(m => { mod = m; if (!gone && root) m.mountAll(root); });
    return () => { gone = true; if (mod && root) mod.unmountAll(root); };
  }, []);

  return <>
    <section className="hero hero--photo" data-enter aria-labelledby="hero-h">
      <img className="hero__bg" src={hero} alt="A Circura paper bag beside medicine boxes, a bottle and blister strips" width={1536} height={1024} fetchPriority="high"/>
      <div className="wrap">
        <div className="hero-text">
          <p className="hero__kicker">Medicines delivered, packs collected</p>
          <h1 id="hero-h" data-enter-whole><span className="hero__line"><span>Online pharmacy</span></span> <span className="hero__line"><span>with take-back</span></span></h1>
          <p className="hero__lead">Order what your household needs. When it arrives, hand the rider your empty packs and sealed expired tablets, and earn points on your next order.</p>
          <div className="btn-row">
            <Link to="/shop" className="btn btn--primary">Shop medicines</Link>
            <a href="#returns" className="btn btn--secondary">See what we collect</a>
          </div>
        </div>
        <dl className="hero__facts" aria-label="Delivery and returns">
          <div><dt>₹499</dt><dd>free delivery from</dd></div>
          <div><dt>3 slots</dt><dd>9 am to 6 pm, the day it arrives</dd></div>
          <div><dt>{RETURN_POINTS} points</dt><dd>for each verified return</dd></div>
        </dl>
      </div>
    </section>

    <section className="section" id="shop" aria-labelledby="shop-h">
      <div className="wrap">
        <h2 id="shop-h">Medicines and everyday essentials</h2>
        <form className="search" role="search" onSubmit={e => { e.preventDefault(); void navigate({ to: '/shop', search: search.trim() ? { q: search.trim() } : {} }); }}>
          <label htmlFor="home-q" className="search__label">Search by medicine or product name</label>
          <div className="search__row">
            <input id="home-q" type="search" value={search} onChange={e => setSearch(e.target.value)} autoComplete="off"/>
            <button type="submit" className="btn btn--primary">Search medicines</button>
          </div>
        </form>
        <ul className="pills" aria-label="Categories">
          {categories.map(category => <li key={category}><Link to="/shop" search={{ category }} className="pill">{category}</Link></li>)}
        </ul>
        <div className="pcards">{featured.map(p => <HomeCard key={p.id} product={p}/>)}</div>
      </div>
    </section>

    <section className="section section--dark statement" id="how" data-moment="word-highlight" aria-labelledby="how-h">
      <div className="wrap">
        <h2 id="how-h" className="t-label">Returns travel back with your delivery</h2>
        {/* the moment splits these words into spans; screen readers get the plain copy beside it */}
        <p className="sr-only">Empty cartons, empty blister packs and sealed expired tablets go back with the rider who brings your next order. Our partner checks the bag, sends it for authorised disposal, and the points reach your Eco Wallet.</p>
        <p className="mo-wh__text" aria-hidden="true">Empty cartons, empty blister packs and sealed expired tablets go back with the rider who brings your next order. Our partner checks the bag, sends it for authorised disposal, and the points reach your <strong>Eco Wallet</strong>.</p>
        <ol className="steps">
          <li><span className="steps__n">1</span><h3>Order medicines online</h3><p>Search, add to cart and pay. Items that need a prescription ask you to upload it before the order is placed.</p></li>
          <li><span className="steps__n">2</span><h3>Hand the return bag to the rider</h3><p>Tick “Add a waste return” at checkout, choose a collection slot, and hand the packed bag over when the order arrives.</p></li>
          <li><span className="steps__n">3</span><h3>Eco points after the bag is checked</h3><p>Points show as pending until the partner verifies the bag, then move to available for your next order.</p></li>
        </ol>
      </div>
    </section>

    <section className="section" id="returns" aria-labelledby="returns-h">
      <div className="wrap split">
        <div className="split__text">
          <h2 id="returns-h">What goes in the return bag</h2>
          <p className="section__intro">Pack these in a closed bag or box and hand it over when your order arrives.</p>
          <h3 className="list__head">Accepted in the return bag</h3>
          <ul className="list list--yes">{wasteTypes.map(t => <li key={t}>{t}</li>)}</ul>
          <h3 className="list__head list__head--no">Kept out of the return bag</h3>
          <ul className="list list--no">{excludedItems.map(t => <li key={t}>{t}</li>)}</ul>
          <p className="lists__note">For these, ask your municipal corporation or a local authorised biomedical waste facility where to take them.</p>
        </div>
        <div className="split__media"><ReturnStep/></div>
      </div>
    </section>

    <section className="section section--surface" id="wallet" aria-labelledby="wallet-h">
      <div className="wrap split">
        <div className="split__text">
          <h2 id="wallet-h">Eco points for every verified return</h2>
          <p className="section__intro">A return shows as pending until our partner checks the bag. Then the points move to available, ready for your next order.</p>
          <dl className="rules">
            <div><dt>1 point</dt><dd>takes ₹1 off an order</dd></div>
            <div><dt>100 points</dt><dd>the most you can use on one order</dd></div>
            <div><dt>20%</dt><dd>of an order’s value, at most, paid in points</dd></div>
          </dl>
        </div>
        <div className="split__media"><WalletPanel/></div>
      </div>
    </section>
  </>;
}
