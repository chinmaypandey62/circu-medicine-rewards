import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { toast } from 'sonner';
import { PageIntro, DemoNotice, EmptyState, OrderDetails, ReturnHistory, ShopLink } from '@/components/circura/shared';
import { TextField } from '@/components/circura/form-field';
import { SignInGate } from '@/components/circura/sign-in-gate';
import { useDemo } from '@/components/circura/demo-provider';
import { accountTabs, parseTab, validateProfile, type AccountTab, type Profile } from '@/lib/circura/account';
import { newId, validateAddressFields, type CheckoutErrors, type NewAddress } from '@/lib/circura/checkout';
import type { Address, DemoState } from '@/lib/circura/state';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/account')({
  validateSearch: (search: Record<string, unknown>): { tab?: AccountTab } => (search['tab'] === undefined ? {} : { tab: parseTab(search['tab']) }),
  head: () => pageHead('My account', 'Manage your profile, addresses, orders, returns and settings. Everything is kept in this browser only.'),
  component: Account,
});

function Account() {
  const { state, ready } = useDemo();
  const { tab } = Route.useSearch();
  const navigate = useNavigate({ from: '/account' });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = parseTab(tab);
  const intro = <PageIntro eyebrow="MY ACCOUNT" title="My account">Your details, orders and returns, kept in this browser.</PageIntro>;
  if (!ready) return <>{intro}<div className="container-site page-content"><p aria-live="polite">Loading your account…</p></div></>;
  if (!state.session.signedIn) return <>{intro}<div className="container-site page-content"><SignInGate title="Log in to see your account">My account needs a demo sign-in. Only your name and email are kept, in this browser.</SignInGate></div></>;

  const go = (next: AccountTab) => void navigate({ search: { tab: next }, replace: true });
  function onKeyDown(event: KeyboardEvent) {
    const index = accountTabs.findIndex(t => t.id === active);
    const target = { ArrowRight: (index + 1) % accountTabs.length, ArrowLeft: (index + accountTabs.length - 1) % accountTabs.length, Home: 0, End: accountTabs.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    go(accountTabs[target]!.id);
    tabRefs.current[target]?.focus();
  }

  return <>{intro}
    <div className="container-site page-content"><DemoNotice>Nothing here is a real account. Your details are kept in this browser only and are not sent anywhere.</DemoNotice>
      <div className="account-tabs" role="tablist" aria-label="Account sections" onKeyDown={onKeyDown}>
        {accountTabs.map((t, i) => <button key={t.id} ref={el => { tabRefs.current[i] = el; }} type="button" role="tab" id={`tab-${t.id}`} className="account-tab" aria-selected={active === t.id} aria-controls="account-panel" tabIndex={active === t.id ? 0 : -1} onClick={() => go(t.id)}>{t.label}</button>)}
      </div>
      <div className="account-content" role="tabpanel" id="account-panel" aria-labelledby={`tab-${active}`}>
        {active === 'profile' && <ProfileTab/>}
        {active === 'addresses' && <AddressesTab/>}
        {active === 'orders' && <OrdersTab/>}
        {active === 'returns' && <section aria-labelledby="returns-title"><h2 id="returns-title">Returns</h2><ReturnHistory entries={state.returns}/></section>}
        {active === 'notifications' && <NotificationsTab/>}
        {active === 'privacy' && <PrivacyTab/>}
      </div>
    </div></>;
}

function ProfileTab() {
  const { state, dispatch } = useDemo();
  const [form, setForm] = useState<Profile>(state.profile);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const errors = submitted ? validateProfile(form) : {};
  const set = (field: keyof Profile) => (value: string) => { setSaved(false); setForm(f => ({ ...f, [field]: value })); };
  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateProfile(form);
    const first = (['name', 'email', 'phone'] as const).find(field => found[field]);
    if (first) { document.getElementById(`profile-${first}`)?.focus(); return; }
    dispatch({ type: 'profile', profile: { name: form.name.trim(), email: form.email.trim(), phone: form.phone } });
    setSaved(true);
    setSubmitted(false);
  }
  return <section aria-labelledby="profile-title"><h2 id="profile-title">Profile</h2>
    <form className="account-form" onSubmit={submit} noValidate>
      <TextField id="profile-name" label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name}/>
      <TextField id="profile-email" label="Email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email}/>
      <TextField id="profile-phone" label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.phone} onChange={set('phone')} error={errors.phone}/>
      <div className="btn-row"><button type="submit" className="btn btn--primary">Save profile</button><span className="save-note" role="status">{saved ? 'Profile saved in this browser.' : ''}</span></div>
    </form></section>;
}

const blankAddress: NewAddress = { name: '', phone: '', line: '', city: '', pincode: '' };
type AddressDraft = NewAddress & { id: string; label: string };
const draftOf = (a?: Address): AddressDraft => a ? { id: a.id, label: a.label, name: a.name, phone: a.phone, line: a.line, city: a.city, pincode: a.pincode } : { ...blankAddress, id: '', label: '' };

function AddressesTab() {
  const { state, dispatch } = useDemo();
  const [draft, setDraft] = useState<AddressDraft | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [focusId, setFocusId] = useState('');
  // the control that had focus often unmounts, so focus is moved on purpose after each change
  useEffect(() => { if (focusId) { document.getElementById(focusId)?.focus(); setFocusId(''); } }, [focusId]);
  const errors: CheckoutErrors = draft && submitted ? validateAddressFields(draft) : {};
  const set = (field: keyof AddressDraft) => (value: string) => setDraft(d => d && { ...d, [field]: value });
  const open = (a?: Address) => { setDraft(draftOf(a)); setSubmitted(false); setDeleting(null); setMessage(''); setFocusId('address-label'); };
  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setSubmitted(true);
    const found = validateAddressFields(draft);
    const first = (['name', 'phone', 'line', 'city', 'pincode'] as const).find(field => found[field]);
    if (first) { document.getElementById(`address-${first}`)?.focus(); return; }
    dispatch({ type: 'save-address', address: { id: draft.id || newId('ADDR'), label: draft.label.trim() || 'Saved address', name: draft.name.trim(), phone: draft.phone, line: draft.line.trim(), city: draft.city.trim(), pincode: draft.pincode } });
    setMessage(draft.id ? 'Address updated.' : 'Address added.');
    setDraft(null);
    setFocusId('addresses-title');
  }
  return <section aria-labelledby="addresses-title"><h2 id="addresses-title" tabIndex={-1}>Addresses</h2>
    <p className="save-note" role="status">{message}</p>
    {state.addresses.length === 0 && !draft && <EmptyState title="No saved addresses" action={<button type="button" className="btn btn--primary" onClick={() => open()}>Add an address</button>}>Add an address to pick it quickly at checkout.</EmptyState>}
    {state.addresses.map(a => <article className="history-item address-card" key={a.id}>
      <h3>{a.label}</h3><p>{a.name} · {a.phone}</p><p>{a.line}, {a.city} – {a.pincode}</p>
      {deleting === a.id
        ? <div className="confirm-row" role="alert"><p>Delete this address?</p><div className="btn-row"><button type="button" className="btn btn--primary" onClick={() => { dispatch({ type: 'delete-address', id: a.id }); setDeleting(null); setMessage('Address deleted.'); setFocusId('addresses-title'); }}>Delete address</button><button type="button" id={`address-keep-${a.id}`} className="btn btn--secondary" onClick={() => { setDeleting(null); setFocusId(`address-delete-${a.id}`); }}>Keep address</button></div></div>
        : <div className="btn-row"><button type="button" className="btn btn--secondary" aria-label={`Edit address, ${a.label}`} onClick={() => open(a)}>Edit address</button><button type="button" id={`address-delete-${a.id}`} className="btn btn--secondary" aria-label={`Delete address, ${a.label}`} onClick={() => { setDeleting(a.id); setDraft(null); setMessage(''); setFocusId(`address-keep-${a.id}`); }}>Delete address</button></div>}
    </article>)}
    {draft ? <form className="account-form address-form" onSubmit={save} noValidate aria-label={draft.id ? 'Edit address' : 'Add an address'}>
      <h3>{draft.id ? 'Edit address' : 'Add an address'}</h3>
      <div className="form-grid">
        <TextField id="address-label" className="form-full" label="Label (optional)" value={draft.label} onChange={set('label')} maxLength={30} hint="For example Home or Work."/>
        <TextField id="address-name" label="Full name" autoComplete="name" value={draft.name} onChange={set('name')} error={errors.name}/>
        <TextField id="address-phone" label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={draft.phone} onChange={set('phone')} error={errors.phone}/>
        <TextField id="address-line" className="form-full" label="House number and street" autoComplete="street-address" value={draft.line} onChange={set('line')} error={errors.line}/>
        <TextField id="address-city" label="City" autoComplete="address-level2" value={draft.city} onChange={set('city')} error={errors.city}/>
        <TextField id="address-pincode" label="Pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={draft.pincode} onChange={set('pincode')} error={errors.pincode}/>
      </div>
      <div className="btn-row"><button type="submit" className="btn btn--primary">Save address</button><button type="button" className="btn btn--secondary" onClick={() => { setDraft(null); setFocusId('addresses-title'); }}>Cancel</button></div>
    </form> : state.addresses.length > 0 && <div className="btn-row"><button type="button" className="btn btn--primary" onClick={() => open()}>Add an address</button></div>}
  </section>;
}

function OrdersTab() {
  const { state } = useDemo();
  return <section aria-labelledby="orders-title"><h2 id="orders-title">Orders</h2>
    {state.orders.length === 0 ? <EmptyState title="No orders yet" action={<ShopLink>Shop medicines</ShopLink>}>Orders you place in this browser appear here, newest first.</EmptyState>
      : state.orders.map(order => <OrderDetails key={order.id} order={order}/>)}
  </section>;
}

const prefRows: { key: keyof DemoState['prefs']; label: string; text: string }[] = [
  { key: 'orderUpdates', label: 'Order updates', text: 'Confirmation and delivery status for your orders.' },
  { key: 'returnUpdates', label: 'Return updates', text: 'Collection and verification status for your waste returns.' },
  { key: 'offers', label: 'Offers and news', text: 'Occasional messages about new products and Eco point offers.' },
];

function NotificationsTab() {
  const { state, dispatch } = useDemo();
  const [message, setMessage] = useState('');
  return <section aria-labelledby="notifications-title"><h2 id="notifications-title">Notifications</h2>
    <p className="section-note">These choices are saved in this browser. No messages are sent in this prototype.</p>
    <div className="pref-list">{prefRows.map(row => <label className="pref-row" key={row.key}>
      <input type="checkbox" role="switch" className="switch" checked={state.prefs[row.key]} onChange={e => { dispatch({ type: 'prefs', prefs: { ...state.prefs, [row.key]: e.target.checked } }); setMessage(`${row.label} turned ${e.target.checked ? 'on' : 'off'}.`); }}/>
      <span><strong>{row.label}</strong><small>{row.text}</small></span>
    </label>)}</div>
    <p className="save-note" role="status">{message}</p></section>;
}

function PrivacyTab() {
  const { dispatch } = useDemo();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  return <section aria-labelledby="privacy-title"><h2 id="privacy-title">Privacy and settings</h2>
    <h3>What is stored, and where</h3>
    <ul className="plain-list">
      <li>Your name, email and mobile number, saved addresses, cart, orders, returns, Eco points and notification choices.</li>
      <li>All of it lives in this browser only. Nothing is sent to a server, and another browser or device will not see it.</li>
      <li>Any password you type at log in is checked for length and thrown away. It is never stored.</li>
      <li>For a prescription, only the file name is kept, never the file. Circura never asks for card numbers, UPI ids or bank details.</li>
    </ul>
    <h3>Your session</h3>
    <div className="btn-row"><button type="button" className="btn btn--secondary" onClick={() => { dispatch({ type: 'sign-out' }); toast.success('You are signed out.'); void navigate({ to: '/' }); }}>Sign out</button></div>
    <h3>Demo data</h3>
    {confirming
      ? <div className="confirm-row" role="alert"><p>Clear everything stored in this browser? Your orders, returns, points, addresses and sign-in are removed and cannot be brought back.</p><div className="btn-row"><button type="button" className="btn btn--primary" onClick={() => { dispatch({ type: 'reset' }); toast.success('Your demo data is cleared.'); void navigate({ to: '/' }); }}>Clear my demo data</button><button type="button" className="btn btn--secondary" onClick={() => setConfirming(false)}>Keep my data</button></div></div>
      : <><p className="section-note">Remove your orders, returns, points and addresses from this browser and start again.</p><div className="btn-row"><button type="button" className="btn btn--secondary" onClick={() => setConfirming(true)}>Clear my demo data</button></div></>}
    <p className="section-note">Questions about your data? See <Link to="/help" className="link">Help and support</Link>.</p>
  </section>;
}
