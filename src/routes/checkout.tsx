import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { PageIntro, DemoNotice, EmptyState, ShopLink } from '@/components/circura/shared';
import { FieldError, TextField } from '@/components/circura/form-field';
import { SignInGate } from '@/components/circura/sign-in-gate';
import { useDemo } from '@/components/circura/demo-provider';
import { collectionSlots, excludedItems, money, productById, wasteTypes } from '@/lib/circura/catalogue';
import { cartTotals, RETURN_POINTS, type Address, type DemoOrder, type WasteReturn } from '@/lib/circura/state';
import { checkoutFieldOrder, newId, NEW_ADDRESS, orderDate, paymentMethods, validateCheckout, type CheckoutField, type NewAddress } from '@/lib/circura/checkout';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/checkout')({ head: () => pageHead('Checkout', 'Choose a delivery address, add an optional waste return and place your order. Payments are simulated.'), component: Checkout });

const blankAddress: NewAddress = { name: '', phone: '', line: '', city: '', pincode: '' };
const fieldId = (field: CheckoutField) => `checkout-${field}`;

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

  if (!ready || placing) return <><PageIntro eyebrow="CHECKOUT" title="Checkout"/><div className="container-site page-content"><p aria-live="polite">{placing ? 'Placing your order…' : 'Loading your checkout…'}</p></div></>;
  if (!state.session.signedIn) return <><PageIntro eyebrow="CHECKOUT" title="Checkout"/><div className="container-site page-content"><SignInGate title="Log in to check out">Checkout needs a demo sign-in. Only your name and email are kept, in this browser.</SignInGate></div></>;
  if (!state.cart.length) return <><PageIntro eyebrow="CHECKOUT" title="Checkout"/><div className="container-site page-content"><EmptyState title="Your cart is empty" action={<ShopLink>Shop medicines</ShopLink>}>Add a medicine to your cart, then come back to check out.</EmptyState></div></>;

  const addressChoice = choice || state.addresses[0]?.id || NEW_ADDRESS;
  const needsPrescription = state.cart.some(line => productById(line.productId)?.rx);
  const form = { addressChoice, newAddress, needsPrescription, prescription, wasteOn, wasteTypes: types, slot, packed, payment };
  const errors = submitted ? validateCheckout(form) : {};
  const totals = cartTotals(state.cart, state.available, useRewards);
  const pointsOffer = cartTotals(state.cart, state.available, true).redeemed;
  const setAddressField = (field: keyof NewAddress) => (value: string) => setNewAddress(a => ({ ...a, [field]: value }));
  const toggleType = (type: string) => setTypes(list => list.includes(type) ? list.filter(t => t !== type) : [...list, type]);

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateCheckout(form);
    const first = checkoutFieldOrder.find(field => found[field]);
    if (first) { document.getElementById(fieldId(first))?.focus(); return; }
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
    <div className="container-site page-content"><DemoNotice>No payment is taken, no prescription is reviewed and nothing is delivered or collected.</DemoNotice>
      <form className="two-column checkout-form" onSubmit={submit} noValidate>
        <div>
          <section className="form-section" aria-labelledby="checkout-address-title"><h2 id="checkout-address-title">Delivery address</h2>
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

          {needsPrescription && <section className="form-section" aria-labelledby="checkout-rx-title"><h2 id="checkout-rx-title">Prescription</h2>
            <p className="section-note">An item in your cart needs a prescription. Upload a PDF, JPG or PNG file. Only the file name is kept.</p>
            <label className="field-label" htmlFor={fieldId('prescription')}>Prescription file</label>
            <input id={fieldId('prescription')} className="field" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e => setPrescription(e.target.files?.[0]?.name ?? '')} aria-invalid={errors.prescription ? true : undefined} aria-describedby={errors.prescription ? `${fieldId('prescription')}-error` : undefined}/>
            {prescription && <p className="field-hint" aria-live="polite">Selected: {prescription}</p>}
            {errors.prescription && <FieldError id={fieldId('prescription')}>{errors.prescription}</FieldError>}
          </section>}

          <section className="form-section" aria-labelledby="checkout-return-title"><h2 id="checkout-return-title">Waste return</h2>
            <label className="check-label"><input type="checkbox" checked={wasteOn} onChange={e => setWasteOn(e.target.checked)}/>Add a waste return to this delivery</label>
            <p className="section-note">Hand over a packed bag at delivery. You earn {RETURN_POINTS} Eco points once the partner verifies it.</p>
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

          <section className="form-section" aria-labelledby="checkout-payment-title"><h2 id="checkout-payment-title">Payment</h2>
            <fieldset className="fieldset"><legend className="field-label">Payment method</legend>
              <div className="choice-list">{paymentMethods.map((method, i) => <label className="choice" key={method}><input id={i === 0 ? fieldId('payment') : undefined} type="radio" name="payment" checked={payment === method} onChange={() => setPayment(method)} aria-invalid={errors.payment ? true : undefined} aria-describedby={errors.payment ? `${fieldId('payment')}-error` : undefined}/><span>{method}</span></label>)}</div>
              {errors.payment && <FieldError id={fieldId('payment')}>{errors.payment}</FieldError>}
            </fieldset>
            <p className="section-note">No payment is taken, and no card or UPI details are asked for.</p>
          </section>

          <section className="form-section" aria-labelledby="checkout-points-title"><h2 id="checkout-points-title">Eco points</h2>
            <label className="check-label"><input type="checkbox" checked={useRewards} disabled={pointsOffer === 0} onChange={e => setUseRewards(e.target.checked)}/>Use my points</label>
            <p className="section-note" aria-live="polite">{pointsOffer > 0 ? `You have ${state.available} points. Using them takes ${money(pointsOffer)} off this order.` : `You have ${state.available} points. They cannot be used on this order.`}</p>
          </section>
        </div>

        <aside className="summary-panel" aria-label="Order summary"><h2>Order summary</h2>
          {state.cart.map(line => { const product = productById(line.productId); return <div className="summary-line" key={line.productId}><span>{product?.name ?? line.productId} × {line.quantity}</span><span>{money((product?.price ?? 0) * line.quantity)}</span></div>; })}
          <div className="summary-line"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          <div className="summary-line"><span>Delivery</span><span>{totals.shipping ? money(totals.shipping) : 'Free'}</span></div>
          {totals.redeemed > 0 && <div className="summary-line"><span>Eco points</span><span>−{money(totals.redeemed)}</span></div>}
          <div className="summary-line summary-total"><span>Total</span><span>{money(totals.total)}</span></div>
          <button type="submit" className="btn btn--primary summary-submit">Place order</button>
          {Object.keys(errors).length > 0 && <p className="field-error" role="alert">Check the fields marked above before placing your order.</p>}
        </aside>
      </form></div></>;
}
