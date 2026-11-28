import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { Banknote, Check, CreditCard, FileText, Smartphone, Upload } from 'lucide-react';
import { PageIntro, EmptyState, ShopLink } from '@/components/circura/shared';
import { FieldError, TextField } from '@/components/circura/form-field';
import { SignInGate } from '@/components/circura/sign-in-gate';
import { useDemo } from '@/components/circura/demo-provider';
import { collectionSlots, excludedItems, money, productById, wasteTypes } from '@/lib/circura/catalogue';
import { cartTotals, RETURN_POINTS, type Address, type DemoOrder, type WasteReturn } from '@/lib/circura/state';
import { cartSavings, checkoutFieldOrder, checkoutSectionsDone, newId, NEW_ADDRESS, orderDate, paymentMethods, validateCheckout, type CheckoutField, type NewAddress } from '@/lib/circura/checkout';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/checkout')({ head: () => pageHead('Checkout', 'Choose a delivery address, add an optional waste return and place your order. Pay by UPI, card or cash on delivery.'), component: Checkout });

const blankAddress: NewAddress = { name: '', phone: '', line: '', city: '', pincode: '' };
const fieldId = (field: CheckoutField) => `checkout-${field}`;
const paymentIcons = { UPI: Smartphone, Card: CreditCard, 'Cash on delivery': Banknote };
const RX_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

function Checkout() {
  const { state, dispatch, ready } = useDemo();
  const router = useRouter();
  const [choice, setChoice] = useState('');
  const [newAddress, setNewAddress] = useState<NewAddress>(blankAddress);
  const [prescription, setPrescription] = useState('');
  const [wasteOn, setWasteOn] = useState(false);
  const [types, setTypes] = useState<string[]>([]);
  const [slot, setSlot] = useState('');
  const [packed, setPacked] = useState(false);
  const [payment, setPayment] = useState('');
  const [useRewards, setUseRewards] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<'replace' | 'input' | null>(null);
  useEffect(() => {
    if (focusAfter.current === 'replace') replaceRef.current?.focus();
    else if (focusAfter.current === 'input') fileRef.current?.focus();
    focusAfter.current = null;
  }, [prescription]);

  if (!ready || placing) return <><PageIntro eyebrow="CHECKOUT" title="Checkout"/><div className="container-site page-content"><p aria-live="polite">{placing ? 'Placing your order…' : 'Loading your checkout…'}</p></div></>;
  if (!state.session.signedIn) return <><PageIntro eyebrow="CHECKOUT" title="Checkout"/><div className="container-site page-content"><SignInGate title="Log in to check out">Log in or create an account to place your order.</SignInGate></div></>;
  if (!state.cart.length) return <><PageIntro eyebrow="CHECKOUT" title="Checkout"/><div className="container-site page-content"><EmptyState title="Your cart is empty" action={<ShopLink>Shop medicines</ShopLink>}>Add a medicine to your cart, then come back to check out.</EmptyState></div></>;

  const addressChoice = choice || state.addresses[0]?.id || NEW_ADDRESS;
  const needsPrescription = state.cart.some(line => productById(line.productId)?.rx);
  const form = { addressChoice, newAddress, needsPrescription, prescription, wasteOn, wasteTypes: types, slot, packed, payment };
  const errors = submitted ? validateCheckout(form) : {};
  const done = checkoutSectionsDone(form);
  const steps: { key: keyof typeof done; label: string }[] = [{ key: 'address' as const, label: 'Address' }, ...(needsPrescription ? [{ key: 'prescription' as const, label: 'Prescription' }] : []), { key: 'waste' as const, label: 'Waste return' }, { key: 'payment' as const, label: 'Payment' }];
  const stepNumber = (key: keyof typeof done) => steps.findIndex(step => step.key === key) + 1;
  const savings = cartSavings(state.cart);
  const totals = cartTotals(state.cart, state.available, useRewards);
  const pointsOffer = cartTotals(state.cart, state.available, true).redeemed;
  const setAddressField = (field: keyof NewAddress) => (value: string) => setNewAddress(a => ({ ...a, [field]: value }));
  const toggleType = (type: string) => setTypes(list => list.includes(type) ? list.filter(t => t !== type) : [...list, type]);

  const chooseFile = (name: string) => { focusAfter.current = name ? 'replace' : 'input'; setPrescription(name); };
  const removeFile = () => { if (fileRef.current) fileRef.current.value = ''; chooseFile(''); };
  function dropFile(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const files = event.dataTransfer.files;
    if (!files[0]) return;
    if (fileRef.current) fileRef.current.files = files;
    chooseFile(files[0].name);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateCheckout(form);
    const first = checkoutFieldOrder.find(field => found[field]);
    if (first) { (first === 'prescription' && prescription ? replaceRef.current : document.getElementById(fieldId(first)))?.focus(); return; }
    let address: Address | undefined = state.addresses.find(a => a.id === addressChoice);
    if (addressChoice === NEW_ADDRESS || !address) {
      address = { id: newId('ADDR'), label: 'Delivery address', name: newAddress.name.trim(), phone: newAddress.phone, line: newAddress.line.trim(), city: newAddress.city.trim(), pincode: newAddress.pincode };
      dispatch({ type: 'save-address', address });
    }
    const date = orderDate();
    const orderId = newId('CIR');
    const wasteReturn: WasteReturn | undefined = wasteOn ? { id: newId('RET'), orderId, types, slot, address, points: RETURN_POINTS, status: 'Scheduled', date } : undefined;
    const order: DemoOrder = { id: orderId, date, items: state.cart.map(line => ({ ...line })), address, payment, prescription: needsPrescription ? prescription : '', subtotal: totals.subtotal, shipping: totals.shipping, redeemed: totals.redeemed, total: totals.total, status: 'Confirmed', returnId: wasteReturn?.id ?? '' };
    setPlacing(true);
    dispatch(wasteReturn ? { type: 'order', order, wasteReturn } : { type: 'order', order });
    router.history.push(`/order/${orderId}`);
  }

  return <><PageIntro eyebrow="CHECKOUT" title="Checkout">Choose where to deliver, add a waste return if you like, and place your order.</PageIntro>
    <div className="container-site page-content">
      <ol className="checkout-steps" aria-label="Checkout steps">
        {steps.map((step, i) => <li key={step.key} data-done={done[step.key]}><span className="checkout-steps__mark">{done[step.key] ? <Check size={14} aria-hidden="true"/> : i + 1}</span><span>{step.label}</span>{done[step.key] && <span className="sr-only"> (done)</span>}</li>)}
      </ol>
      <form className="two-column checkout-form" onSubmit={submit} noValidate>
        <div>
          <section className="form-section" aria-labelledby="checkout-address-title"><h2 id="checkout-address-title"><span className="step-num">{stepNumber('address')}</span>Delivery address</h2>
            <fieldset className="fieldset"><legend className="field-label">Saved addresses</legend>
            <div className="choice-list">
              {state.addresses.map(a => <label className="choice" key={a.id}><input type="radio" name="address" checked={addressChoice === a.id} onChange={() => setChoice(a.id)}/><span>{a.name} · {a.label}<small>{a.line}, {a.city} – {a.pincode} · {a.phone}</small></span></label>)}
              <label className="choice"><input type="radio" name="address" checked={addressChoice === NEW_ADDRESS} onChange={() => setChoice(NEW_ADDRESS)}/><span>Add a new address</span></label>
            </div>
            </fieldset>
            {addressChoice === NEW_ADDRESS && <div className="form-grid new-address">
              <TextField id={fieldId('name')} label="Full name" autoComplete="name" value={newAddress.name} onChange={setAddressField('name')} error={errors.name}/>
              <TextField id={fieldId('phone')} label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={newAddress.phone} onChange={setAddressField('phone')} error={errors.phone}/>
              <TextField id={fieldId('line')} className="form-full" label="House number and street" autoComplete="street-address" value={newAddress.line} onChange={setAddressField('line')} error={errors.line}/>
              <TextField id={fieldId('city')} label="City" autoComplete="address-level2" value={newAddress.city} onChange={setAddressField('city')} error={errors.city}/>
              <TextField id={fieldId('pincode')} label="Pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={newAddress.pincode} onChange={setAddressField('pincode')} error={errors.pincode}/>
            </div>}
          </section>

          {needsPrescription && <section className="form-section" aria-labelledby="checkout-rx-title"><h2 id="checkout-rx-title"><span className="step-num">{stepNumber('prescription')}</span>Prescription</h2>
            <p className="section-note">An item in your cart needs a prescription. Upload it as a PDF, JPG or PNG file.</p>
            <input id={fieldId('prescription')} ref={fileRef} className="sr-only" type="file" accept={RX_ACCEPT} tabIndex={prescription ? -1 : undefined} aria-label={prescription ? 'Prescription file' : undefined} onChange={e => chooseFile(e.target.files?.[0]?.name ?? '')} aria-invalid={errors.prescription ? true : undefined} aria-describedby={errors.prescription ? `${fieldId('prescription')}-error` : undefined}/>
            {prescription
              ? <div className="rx-file" aria-live="polite"><FileText size={20} aria-hidden="true"/><span className="rx-file__name">{prescription}</span>
                  <button type="button" ref={replaceRef} className="btn btn--secondary" aria-label="Replace prescription file" onClick={() => fileRef.current?.click()}>Replace</button>
                  <button type="button" className="btn btn--secondary" aria-label="Remove prescription file" onClick={removeFile}>Remove</button></div>
              : <label htmlFor={fieldId('prescription')} className="rx-drop" data-dragging={dragging} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={dropFile}><Upload size={22} aria-hidden="true"/><strong>Choose a prescription file</strong><span>or drop it here. PDF, JPG or PNG.</span></label>}
            {errors.prescription && <FieldError id={fieldId('prescription')}>{errors.prescription}</FieldError>}
          </section>}

          <section className="form-section" aria-labelledby="checkout-return-title"><h2 id="checkout-return-title"><span className="step-num">{stepNumber('waste')}</span>Waste return</h2>
            <div className="return-toggle"><label className="check-label"><input type="checkbox" checked={wasteOn} onChange={e => setWasteOn(e.target.checked)}/>Add a waste return to this delivery</label><span className="points-badge">+{RETURN_POINTS} points</span></div>
            <p className="section-note">Hand the closed bag to the rider when your order arrives.</p>
            {wasteOn && <div className="return-fields">
              <fieldset className="fieldset"><legend className="field-label">Items to return</legend>
                <div className="choice-list">{wasteTypes.map((type, i) => <label className="choice" key={type}><input id={i === 0 ? fieldId('wasteTypes') : undefined} type="checkbox" checked={types.includes(type)} onChange={() => toggleType(type)} aria-invalid={errors.wasteTypes ? true : undefined} aria-describedby={errors.wasteTypes ? `${fieldId('wasteTypes')}-error` : undefined}/><span>{type}</span></label>)}</div>
                {errors.wasteTypes && <FieldError id={fieldId('wasteTypes')}>{errors.wasteTypes}</FieldError>}
              </fieldset>
              <div className="not-collected"><h3>Not collected</h3><ul>{excludedItems.map(item => <li key={item}>{item}</li>)}</ul><p>For these, ask your municipal corporation or a local authorised biomedical waste facility.</p></div>
              <fieldset className="fieldset"><legend className="field-label">Collection slot</legend>
                <div className="choice-list">{collectionSlots.map((option, i) => <label className="choice" key={option}><input id={i === 0 ? fieldId('slot') : undefined} type="radio" name="slot" checked={slot === option} onChange={() => setSlot(option)} aria-invalid={errors.slot ? true : undefined} aria-describedby={errors.slot ? `${fieldId('slot')}-error` : undefined}/><span>{option}</span></label>)}</div>
                {errors.slot && <FieldError id={fieldId('slot')}>{errors.slot}</FieldError>}
              </fieldset>
              <div><label className="check-label"><input id={fieldId('packed')} type="checkbox" checked={packed} onChange={e => setPacked(e.target.checked)} aria-invalid={errors.packed ? true : undefined} aria-describedby={errors.packed ? `${fieldId('packed')}-error` : undefined}/>I have packed the items in a closed bag, away from children</label>
                {errors.packed && <FieldError id={fieldId('packed')}>{errors.packed}</FieldError>}</div>
            </div>}
          </section>

          <section className="form-section" aria-labelledby="checkout-payment-title"><h2 id="checkout-payment-title"><span className="step-num">{stepNumber('payment')}</span>Payment</h2>
            <fieldset className="fieldset"><legend className="field-label">Payment method</legend>
              <div className="pay-cards">{paymentMethods.map((method, i) => { const Icon = paymentIcons[method]; return <label className="pay-card" key={method}><input id={i === 0 ? fieldId('payment') : undefined} className="sr-only" type="radio" name="payment" checked={payment === method} onChange={() => setPayment(method)} aria-invalid={errors.payment ? true : undefined} aria-describedby={errors.payment ? `${fieldId('payment')}-error` : undefined}/><Icon size={22} aria-hidden="true"/><span>{method}</span><span className="pay-card__check" aria-hidden="true"><Check size={14}/></span></label>; })}</div>
              {errors.payment && <FieldError id={fieldId('payment')}>{errors.payment}</FieldError>}
            </fieldset>
          </section>

          <section className="form-section" aria-labelledby="checkout-points-title"><h2 id="checkout-points-title">Eco points</h2>
            <label className="check-label"><input type="checkbox" checked={useRewards} disabled={pointsOffer === 0} onChange={e => setUseRewards(e.target.checked)}/>Use my points</label>
            <p className="section-note" aria-live="polite">{pointsOffer > 0 ? `You have ${state.available} points. Using them takes ${money(pointsOffer)} off this order.` : `You have ${state.available} points. They cannot be used on this order.`}</p>
          </section>
        </div>

        <aside className="summary-panel" aria-label="Order summary"><h2>Order summary</h2>
          {state.cart.map(line => { const product = productById(line.productId); return <div className="summary-line summary-item" key={line.productId}>{product && <img src={product.image} alt="" width={48} height={48}/>}<span>{product?.name ?? line.productId} × {line.quantity}</span><span>{money((product?.price ?? 0) * line.quantity)}</span></div>; })}
          <div className="summary-line"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          <div className="summary-line"><span>Delivery</span><span>{totals.shipping ? money(totals.shipping) : 'Free'}</span></div>
          {totals.redeemed > 0 && <div className="summary-line"><span>Points discount</span><span>−{money(totals.redeemed)}</span></div>}
          <div className="summary-line summary-total"><span>Total</span><span>{money(totals.total)}</span></div>
          {savings > 0 && <p className="summary-save">You save {money(savings)}</p>}
          <button type="submit" className="btn btn--primary summary-submit">Place order</button>
          {Object.keys(errors).length > 0 && <p className="field-error" role="alert">Check the fields marked above before placing your order.</p>}
        </aside>
      </form></div></>;
}
