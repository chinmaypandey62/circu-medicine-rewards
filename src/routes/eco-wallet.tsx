import { createFileRoute, Link } from '@tanstack/react-router';
import { PageIntro, DemoNotice } from '@/components/circura/shared';
import { SignInGate } from '@/components/circura/sign-in-gate';
import { useDemo } from '@/components/circura/demo-provider';
import { pendingPoints, RETURN_POINTS } from '@/lib/circura/state';
import { returnImpact } from '@/lib/circura/returns';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/eco-wallet')({ head: () => pageHead('Eco Wallet', 'See your Eco points, how they are earned and where to use them. Points are simulated.'), component: EcoWallet });

const signed = (points: number) => `${points > 0 ? '+' : points < 0 ? '−' : ''}${Math.abs(points)}`;

function EcoWallet() {
  const { state, ready } = useDemo();
  if (!ready) return <><PageIntro eyebrow="ECO WALLET" title="Eco Wallet"/><div className="container-site page-content"><p aria-live="polite">Loading your wallet…</p></div></>;
  if (!state.session.signedIn) return <><PageIntro eyebrow="ECO WALLET" title="Eco Wallet"/><div className="container-site page-content"><SignInGate title="Log in to see your wallet">Your Eco Wallet needs a demo sign-in. Only your name and email are kept, in this browser.</SignInGate></div></>;
  const impact = returnImpact(state.returns);
  return <><PageIntro eyebrow="ECO WALLET" title="Eco Wallet">Points you earn from verified waste returns, and where you can use them.</PageIntro>
    <div className="container-site page-content"><DemoNotice>Points have no cash value and nothing is paid out. Balances are simulated.</DemoNotice>
      <div className="balance-grid">
        <div className="balance-card"><div className="balance-label">Available</div><div className="balance-value">{state.available} <span>points</span></div><p>Ready to use at checkout</p></div>
        <div className="balance-card"><div className="balance-label">Pending</div><div className="balance-value">{pendingPoints(state)} <span>points</span></div><p>Credited when a partner verifies the return</p></div>
        <div className="balance-card"><div className="balance-label">Redeemed</div><div className="balance-value">{state.redeemed} <span>points</span></div><p>Already used on orders</p></div>
      </div>

      <div className="wallet-columns">
        <section className="return-section" aria-labelledby="rules-title"><h2 id="rules-title">How points work</h2>
          <ul className="plain-list">
            <li>A verified return earns {RETURN_POINTS} points. Points are credited once per return.</li>
            <li>Points stay pending until a partner verifies the return.</li>
            <li>1 point is worth ₹1 off an eligible order.</li>
            <li>On one order you can use at most 100 points and at most 20% of the order subtotal.</li>
          </ul>
        </section>
        <section className="return-section" aria-labelledby="use-title"><h2 id="use-title">Where to use points</h2>
          <p>Use your points at checkout on an eligible order. Choose &ldquo;Use my points&rdquo; and the discount is taken off the total.</p>
          <div className="btn-row"><Link to="/cart" className="btn btn--primary">Go to cart</Link></div>
        </section>
      </div>

      <section className="return-section" aria-labelledby="history-title"><h2 id="history-title">Transaction history</h2>
        {state.transactions.length ? <div className="table-wrap"><table className="history-table"><caption className="sr-only">Eco points transactions</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Description</th><th scope="col">Points</th><th scope="col">Status</th></tr></thead>
          <tbody>{state.transactions.map(t => <tr key={t.id}><td>{t.date}</td><td>{t.title}</td><td>{signed(t.points)}</td><td>{t.status}</td></tr>)}</tbody></table></div> : <p>No transactions yet.</p>}
      </section>

      <section className="return-section" aria-labelledby="impact-title"><h2 id="impact-title">Your impact</h2>
        {impact.verified ? <><p>You have {impact.verified} verified {impact.verified === 1 ? 'return' : 'returns'}.</p>
          <ul className="plain-list">{impact.types.map(t => <li key={t.type}>{t.type}: in {t.count} {t.count === 1 ? 'return' : 'returns'}</li>)}</ul></>
          : <><p>No returns are verified yet. Your impact appears here after a partner verifies a return.</p><div className="btn-row"><Link to="/return-waste" className="btn btn--secondary">Book a return</Link></div></>}
      </section>
    </div></>;
}
