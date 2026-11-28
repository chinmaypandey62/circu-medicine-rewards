/*
  Home, built with the taste-skill (design-taste-frontend 2.5).
  kind: product (page type product, site-kind other): an online pharmacy selling goods, plus doorstep take-back.
  deal: hero photo (film dealt first: no film; product dealt next: the packaging fills half the frame, so dealt again);
        palette: the client's own brand colours from the deck (forest, sage, mist, ivory, amber) via start.mjs brand;
        type: Onest (third pairing dealt for product: Bricolage's narrow ink-trapped letters and Archivo's wide technical
        ones both clash with the logo's round geometric wordmark); nav-mega; footer-columns;
        close-photo dealt, no unused photograph left, so close-type; rhythm dark-band; buttons block; mark: the client's logo.
  moments: word-highlight in #how (the statement: what happens to the returned bag); pinned-chapters in #journey
        (the loop told in three steps, one frame changing beside them: checkout, tracking, wallet).
  pictures: never cropped top or bottom. The hero photograph stands at full height on the right over a ground
        sampled from its own wall and table; product shots stay square.
  screens at 1440x900: hero 1, shop 1, how 1 (moment), journey 2 (moment), closing footer 1.
*/
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { useDemo } from '@/components/circura/demo-provider';
import { productById, categories, money, wasteTypes, excludedItems, type Product } from '@/lib/circura/catalogue';
import { RETURN_POINTS } from '@/lib/circura/state';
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

/* The journey's three frames: the product at each step, drawn as read-only UI. Each plays one small change of
   state when the pinned-chapters moment brings it on screen (CSS on .is-on); at rest they show the end state. */
function FrameReturn() {
  return <div className="ui-card" role="img" aria-label={`Checkout: a waste return added to the delivery, ${wasteTypes.length} item types ticked, the 12 pm to 3 pm slot chosen, ${RETURN_POINTS} points pending`}>
    <div className="ui-card__head"><span>Waste return</span><span className="ui-switch"><span>Added to this delivery</span><i/></span></div>
    <p className="ui-label">What is in the bag</p>
    <ul className="ui-ticks">{wasteTypes.map(t => <li key={t}><span className="ui-tick"/>{t}</li>)}</ul>
    <p className="ui-label">Collection slot, the day it arrives</p>
    <div className="ui-slots">{slotTimes.map((t, i) => <span key={t} className={i === 1 ? 'is-picked' : undefined}>{t}</span>)}</div>
    <p className="ui-foot"><strong>+{RETURN_POINTS} points</strong> pending until our partner checks the bag</p>
  </div>;
}

function FrameTrack() {
  const stages = [['Requested', 'With order CIR-208415'], ['Collected by the rider', 'Today, 12 pm – 3 pm'], ['Checked by our partner', 'Usually within 2 days'], ['Sent for authorised disposal', 'After the check']];
  return <div className="ui-card" role="img" aria-label="Return tracking: requested, collected by the rider, then checked by our partner and sent for authorised disposal">
    <div className="ui-card__head"><span>Return RET-1042</span><span className="ui-pill ui-pill--ok">Collected</span></div>
    <ol className="ui-track">
      {stages.map(([title, note], i) => <li key={title} className={i < 2 ? 'is-done' : i === 2 ? 'is-next' : undefined}><span className="ui-track__dot"/><span><strong>{title}</strong><small>{note}</small></span></li>)}
    </ol>
    <p className="ui-foot">In the bag: {wasteTypes.length} item types, packed and closed</p>
  </div>;
}

function FrameWallet() {
  return <div className="ui-card" role="img" aria-label={`Eco Wallet: ${RETURN_POINTS} points from return RET-1042 move from pending to available, 320 points available`}>
    <div className="ui-card__head"><span>Eco Wallet</span><span className="ui-muted">Return RET-1042</span></div>
    <p className="ui-label">Available to use</p>
    <p className="ui-balance"><span className="ui-balance__old">240</span><span className="ui-balance__new">320</span><small>points</small></p>
    <ul className="ui-rows">
      <li><span>Waste return RET-1042</span><b>+{RETURN_POINTS}</b><span className="ui-flip"><span className="ui-pill ui-pill--wait">Pending</span><span className="ui-pill ui-pill--ok">Available</span></span></li>
      <li><span>Welcome points</span><b>+240</b><span className="ui-pill ui-pill--ok">Available</span></li>
    </ul>
    <p className="ui-foot">On a ₹500 order, <strong>100 points</strong> take ₹100 off.</p>
  </div>;
}

function Home() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  // the dealt moments (word-highlight, pinned-chapters), mounted from the kit's loader exactly as moments.md says;
  // a layout effect, so its clean-up runs before React detaches the sections and the moments can put the DOM back
  useLayoutEffect(() => {
    type Moments = { mountAll: (r: Element) => unknown; unmountAll: (r: Element) => void };
    const root = document.getElementById('main-content');
    let mod: Moments | null = null;
    let gone = false;
    void kitImport<Moments>('/assets/moments/moments.js').then(m => { mod = m; if (!gone && root) m.mountAll(root); });
    return () => { gone = true; if (mod && root) mod.unmountAll(root); };
  }, []);

  // the journey's frames hold their first state until the section is on screen: the moment opens step 1 at load,
  // so without this the first frame would play its change while the visitor is still in the hero
  useEffect(() => {
    const el = document.getElementById('journey');
    if (!el || !('IntersectionObserver' in window)) { el?.classList.add('is-seen'); return; }
    const io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { el.classList.add('is-seen'); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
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
            <a href="#how" className="btn btn--secondary">See what we collect</a>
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
        <div className="lists">
          <div><h3 className="list__head">Accepted in the return bag</h3><ul className="list">{wasteTypes.map(t => <li key={t}>{t}</li>)}</ul></div>
          <div><h3 className="list__head list__head--no">Kept out of the return bag</h3><ul className="list">{excludedItems.map(t => <li key={t}>{t}</li>)}</ul>
            <p className="lists__note">For these, ask your municipal corporation or a local authorised biomedical waste facility where to take them.</p></div>
        </div>
      </div>
    </section>

    <section className="section journey" id="journey" style={{ '--h': 2 } as CSSProperties} data-moment="pinned-chapters" aria-labelledby="journey-h">
      <div className="wrap mo-pc__grid">
        <div className="mo-pc__text">
          <h2 id="journey-h">From your order to your points</h2>
          <ol className="mo-pc__steps">
            <li className="mo-pc__step">
              <h3>Add a return to your order</h3>
              <p>At checkout, tick “Add a waste return”, choose what is in the bag and a collection slot for the day the order arrives.</p>
              <figure className="mo-pc__visual mo-pc__visual--lit"><FrameReturn/></figure>
            </li>
            <li className="mo-pc__step">
              <h3>Hand the bag to the rider</h3>
              <p>The rider who brings your order takes the closed bag. Follow it from collection to authorised disposal in your account.</p>
              <figure className="mo-pc__visual mo-pc__visual--lit"><FrameTrack/></figure>
            </li>
            <li className="mo-pc__step">
              <h3>Points after the check</h3>
              <p>Our partner checks the bag and the points move from pending to available. 1 point takes ₹1 off, up to 100 points an order.</p>
              <figure className="mo-pc__visual mo-pc__visual--lit"><FrameWallet/></figure>
            </li>
          </ol>
        </div>
        <div className="mo-pc__visuals frame"/>
      </div>
    </section>
  </>;
}
