import { createFileRoute } from '@tanstack/react-router';
import { BadgeCheck, Check, ShoppingBag, Truck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PageIntro, ReturnHistory } from '@/components/circura/shared';
import { TextField, FieldError } from '@/components/circura/form-field';
import { SignInGate } from '@/components/circura/sign-in-gate';
import { useDemo } from '@/components/circura/demo-provider';
import { collectionSlots, excludedItems, wasteTypes } from '@/lib/circura/catalogue';
import { RETURN_POINTS, type Address, type WasteReturn } from '@/lib/circura/state';
import { newId, NEW_ADDRESS, orderDate, type NewAddress } from '@/lib/circura/checkout';
import { returnFieldOrder, validateReturn, type ReturnField } from '@/lib/circura/returns';
import { askLocal } from '@/lib/circura/help';
import { pageHead } from '@/lib/circura/metadata';

export const Route = createFileRoute('/return-waste')({ head: () => pageHead('Return medicine waste', 'See what Circura collects, book a waste return and track it. The rider collects it with your next order.'), component: ReturnWaste });

const blankAddress: NewAddress = { name: '', phone: '', line: '', city: '', pincode: '' };
const fieldId = (field: ReturnField) => `return-${field}`;
const steps = [
  { Icon: ShoppingBag, title: 'Add a return', text: 'Add a waste return when you check out, or book one on this page.' },
  { Icon: Truck, title: 'Hand over the closed bag', text: 'Give the packed, closed bag to the Circura rider in your chosen slot.' },
  { Icon: BadgeCheck, title: 'Partner verifies', text: `A partner checks the items. Once verified, ${RETURN_POINTS} Eco points are credited to your wallet.` },
];
const packing = ['Keep tablets in their original sealed packs', 'Flatten empty cartons', 'Put everything in one closed bag', 'Keep the bag away from children until the rider arrives'];

function ReturnWaste() {
  const { state, dispatch, ready } = useDemo();
  const [choice, setChoice] = useState('');
  const [newAddress, setNewAddress] = useState<NewAddress>(blankAddress);
  const [types, setTypes] = useState<string[]>([]);
  const [slot, setSlot] = useState('');
  const [packed, setPacked] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [booked, setBooked] = useState('');

  const addressChoice = choice || state.addresses[0]?.id || NEW_ADDRESS;
  const form = { addressChoice, newAddress, wasteTypes: types, slot, packed };
  const errors = submitted ? validateReturn(form) : {};
  const setAddressField = (field: keyof NewAddress) => (value: string) => setNewAddress(a => ({ ...a, [field]: value }));
  const toggleType = (type: string) => setTypes(list => list.includes(type) ? list.filter(t => t !== type) : [...list, type]);

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateReturn(form);
    const first = returnFieldOrder.find(field => found[field]);
    if (first) { document.getElementById(fieldId(first))?.focus(); return; }
    let address: Address | undefined = state.addresses.find(a => a.id === addressChoice);
    if (addressChoice === NEW_ADDRESS || !address) {
      address = { id: newId('ADDR'), label: 'Collection address', name: newAddress.name.trim(), phone: newAddress.phone, line: newAddress.line.trim(), city: newAddress.city.trim(), pincode: newAddress.pincode };
      dispatch({ type: 'save-address', address });
    }
    const wasteReturn: WasteReturn = { id: newId('RET'), orderId: '', types, slot, address, points: RETURN_POINTS, status: 'Scheduled', date: orderDate() };
    dispatch({ type: 'return', wasteReturn });
    setBooked(wasteReturn.id);
    setChoice(''); setNewAddress(blankAddress); setTypes([]); setSlot(''); setPacked(false); setSubmitted(false);
  }

  return <><PageIntro eyebrow="RETURN WASTE" title="Return medicine waste">Hand empty packs and expired tablets back to Circura and earn Eco points when a partner verifies them.</PageIntro>
    <div className="container-site page-content">
      <section className="return-section" aria-labelledby="how-title"><h2 id="how-title">How returns work</h2>
        <ol className="how-cards">{steps.map(({ Icon, title, text }) => <li key={title}><span className="how-cards__icon"><Icon size={24} aria-hidden="true"/></span><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </section>

      <div className="info-grid">
        <section className="info-section" aria-labelledby="accepted-title"><h2 id="accepted-title">What we collect</h2><ul>{wasteTypes.map(type => <li key={type}>{type}</li>)}</ul></section>
        <section className="info-section excluded" aria-labelledby="excluded-title"><h2 id="excluded-title">What we do not collect</h2><ul>{excludedItems.map(item => <li key={item}>{item}</li>)}</ul><p>{askLocal}</p></section>
      </div>

      <div className="return-columns">
        <section className="return-section" aria-labelledby="safety-title"><h2 id="safety-title">How to pack the bag</h2><ul className="pack-list">{packing.map(item => <li key={item}><span className="pack-list__tick"><Check size={16} aria-hidden="true"/></span>{item}</li>)}</ul></section>
        <section className="return-section" aria-labelledby="slots-title"><h2 id="slots-title">Collection availability</h2><p>Collections are offered in three daily slots.</p><ul className="plain-list">{collectionSlots.map(option => <li key={option}>{option}</li>)}</ul></section>
      </div>

      {!ready ? <p aria-live="polite">Loading your returns…</p> : !state.session.signedIn ? <SignInGate title="Log in to book and track a return">Log in or create an account to book and track a return.</SignInGate> : <>
        <section className="return-section" aria-labelledby="book-title"><h2 id="book-title">Book a return</h2>
          <form className="return-form" onSubmit={submit} noValidate>
            <fieldset className="fieldset"><legend className="field-label">Collection address</legend>
              <div className="choice-list">
                {state.addresses.map(a => <label className="choice" key={a.id}><input type="radio" name="return-address" checked={addressChoice === a.id} onChange={() => setChoice(a.id)}/><span>{a.name} · {a.label}<small>{a.line}, {a.city} – {a.pincode} · {a.phone}</small></span></label>)}
                <label className="choice"><input type="radio" name="return-address" checked={addressChoice === NEW_ADDRESS} onChange={() => setChoice(NEW_ADDRESS)}/><span>Add a new address</span></label>
              </div>
            </fieldset>
            {addressChoice === NEW_ADDRESS && <div className="form-grid new-address">
              <TextField id={fieldId('name')} label="Full name" autoComplete="name" value={newAddress.name} onChange={setAddressField('name')} error={errors.name}/>
              <TextField id={fieldId('phone')} label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={newAddress.phone} onChange={setAddressField('phone')} error={errors.phone}/>
              <TextField id={fieldId('line')} className="form-full" label="House number and street" autoComplete="street-address" value={newAddress.line} onChange={setAddressField('line')} error={errors.line}/>
              <TextField id={fieldId('city')} label="City" autoComplete="address-level2" value={newAddress.city} onChange={setAddressField('city')} error={errors.city}/>
              <TextField id={fieldId('pincode')} label="Pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={newAddress.pincode} onChange={setAddressField('pincode')} error={errors.pincode}/>
            </div>}
            <fieldset className="fieldset"><legend className="field-label">Items to return</legend>
              <div className="choice-list">{wasteTypes.map((type, i) => <label className="choice" key={type}><input id={i === 0 ? fieldId('wasteTypes') : undefined} type="checkbox" checked={types.includes(type)} onChange={() => toggleType(type)} aria-invalid={errors.wasteTypes ? true : undefined} aria-describedby={errors.wasteTypes ? `${fieldId('wasteTypes')}-error` : undefined}/><span>{type}</span></label>)}</div>
              {errors.wasteTypes && <FieldError id={fieldId('wasteTypes')}>{errors.wasteTypes}</FieldError>}
            </fieldset>
            <fieldset className="fieldset"><legend className="field-label">Collection slot</legend>
              <div className="choice-list">{collectionSlots.map((option, i) => <label className="choice" key={option}><input id={i === 0 ? fieldId('slot') : undefined} type="radio" name="return-slot" checked={slot === option} onChange={() => setSlot(option)} aria-invalid={errors.slot ? true : undefined} aria-describedby={errors.slot ? `${fieldId('slot')}-error` : undefined}/><span>{option}</span></label>)}</div>
              {errors.slot && <FieldError id={fieldId('slot')}>{errors.slot}</FieldError>}
            </fieldset>
            <div className="fieldset"><label className="check-label"><input id={fieldId('packed')} type="checkbox" checked={packed} onChange={e => setPacked(e.target.checked)} aria-invalid={errors.packed ? true : undefined} aria-describedby={errors.packed ? `${fieldId('packed')}-error` : undefined}/>I have packed the items in a closed bag, away from children</label>
              {errors.packed && <FieldError id={fieldId('packed')}>{errors.packed}</FieldError>}</div>
            <div className="btn-row return-submit"><button type="submit" className="btn btn--primary">Book return</button></div>
            <p className="section-note" role="status" aria-live="polite">{booked ? `Return ${booked} is booked. You earn ${RETURN_POINTS} Eco points once it is verified. Track it below.` : ''}</p>
          </form>
        </section>
        <section className="return-section" aria-labelledby="track-title"><h2 id="track-title">Track your returns</h2><ReturnHistory entries={state.returns}/></section>
      </>}
    </div></>;
}
