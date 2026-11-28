import { describe, expect, it } from 'vitest';
import { cartTotals, initialState, migrateStoredState, pendingPoints, reducer, sampleAddress, stateSchema, RETURN_POINTS, type Action, type DemoOrder, type DemoState, type WasteReturn } from '@/lib/circura/state';

const run = (state: DemoState, ...actions: Action[]) => actions.reduce(reducer, state);
const withCart = (...ids: string[]) => run(initialState, ...ids.map(productId => ({ type: 'add', productId }) as Action));
const makeOrder = (over: Partial<DemoOrder> = {}): DemoOrder => ({ id: 'ORD-1', date: 'today', items: [{ productId: 'everyday-care', quantity: 1 }], address: sampleAddress, payment: 'UPI', prescription: '', subtotal: 45, shipping: 40, redeemed: 0, total: 85, status: 'Confirmed', returnId: '', ...over });
const makeReturn = (over: Partial<WasteReturn> = {}): WasteReturn => ({ id: 'RET-1', orderId: 'ORD-1', types: ['Empty medicine cartons'], slot: 'slot', address: sampleAddress, points: RETURN_POINTS, status: 'Scheduled', date: 'today', ...over });
const ordered = () => run(withCart('everyday-care'), { type: 'order', order: makeOrder({ returnId: 'RET-1' }), wasteReturn: makeReturn() });

describe('cart', () => {
  it('adds a product and increments on a repeat add', () => {
    const state = withCart('everyday-care', 'everyday-care');
    expect(state.cart).toEqual([{ productId: 'everyday-care', quantity: 2 }]);
  });
  it('ignores an unknown product', () => {
    expect(withCart('nope').cart).toEqual([]);
  });
  it('clamps quantity between 1 and 99', () => {
    const base = withCart('everyday-care');
    expect(run(base, { type: 'quantity', productId: 'everyday-care', quantity: 0 }).cart[0]!.quantity).toBe(1);
    expect(run(base, { type: 'quantity', productId: 'everyday-care', quantity: 500 }).cart[0]!.quantity).toBe(99);
    expect(run(base, { type: 'quantity', productId: 'everyday-care', quantity: 7 }).cart[0]!.quantity).toBe(7);
  });
  it('removes a line', () => {
    expect(run(withCart('everyday-care'), { type: 'remove', productId: 'everyday-care' }).cart).toEqual([]);
  });
});

describe('order', () => {
  it('clears the cart and records the order', () => {
    const state = run(withCart('everyday-care'), { type: 'order', order: makeOrder() });
    expect(state.cart).toEqual([]);
    expect(state.orders.map(o => o.id)).toEqual(['ORD-1']);
  });
  it('titles the redemption transaction with the order id only', () => {
    const state = run(withCart('everyday-care'), { type: 'order', order: makeOrder({ redeemed: 9 }) });
    expect(state.transactions[0]?.title).toBe('Order ORD-1');
  });
  it('redeems points from the wallet', () => {
    const state = run(withCart('everyday-care'), { type: 'order', order: makeOrder({ redeemed: 9 }) });
    expect(state.available).toBe(initialState.available - 9);
    expect(state.redeemed).toBe(initialState.redeemed + 9);
    expect(state.transactions[0]).toMatchObject({ points: -9, status: 'Redeemed' });
  });
  it('rejects redemption above available points', () => {
    const cart = withCart('everyday-care');
    expect(run(cart, { type: 'order', order: makeOrder({ redeemed: initialState.available + 1 }) })).toBe(cart);
  });
  it('ignores a duplicate order id', () => {
    const once = run(withCart('everyday-care'), { type: 'order', order: makeOrder() });
    const again = run({ ...once, cart: [{ productId: 'everyday-care', quantity: 1 }] }, { type: 'order', order: makeOrder() });
    expect(again.orders).toHaveLength(1);
  });
  it('ignores an order with an empty cart', () => {
    expect(run(initialState, { type: 'order', order: makeOrder() })).toBe(initialState);
  });
  it('adds a Pending transaction for an order with a waste return', () => {
    const state = ordered();
    expect(state.returns[0]!.id).toBe('RET-1');
    expect(state.transactions[0]).toMatchObject({ id: 'RET-1', points: RETURN_POINTS, status: 'Pending' });
  });
});

describe('return lifecycle', () => {
  it('verify before collect is a no-op', () => {
    const state = ordered();
    expect(run(state, { type: 'verify', id: 'RET-1' })).toBe(state);
  });
  it('deliver moves the linked return to Collected', () => {
    const state = run(ordered(), { type: 'deliver', id: 'ORD-1' });
    expect(state.orders[0]!.status).toBe('Delivered');
    expect(state.returns.find(r => r.id === 'RET-1')?.status).toBe('Collected');
  });
  it('deliver only moves a Confirmed order', () => {
    const delivered = run(ordered(), { type: 'deliver', id: 'ORD-1' });
    expect(run(delivered, { type: 'deliver', id: 'ORD-1' })).toBe(delivered);
  });
  it('verify after collect credits once and a second verify changes nothing', () => {
    const collected = run(ordered(), { type: 'deliver', id: 'ORD-1' });
    const verified = run(collected, { type: 'verify', id: 'RET-1' });
    expect(verified.available).toBe(collected.available + RETURN_POINTS);
    expect(verified.returns.find(r => r.id === 'RET-1')?.status).toBe('Verified');
    expect(verified.transactions.find(t => t.id === 'RET-1')?.status).toBe('Available');
    expect(run(verified, { type: 'verify', id: 'RET-1' })).toBe(verified);
  });
  it('collect on an order-linked return before delivery is a no-op', () => {
    const state = ordered();
    expect(run(state, { type: 'collect', id: 'RET-1' })).toBe(state);
  });
  it('collect on an order-linked return after delivery needs no change once delivered', () => {
    const delivered = run(ordered(), { type: 'deliver', id: 'ORD-1' });
    expect(run(delivered, { type: 'collect', id: 'RET-1' })).toBe(delivered);
  });
  it('collect moves a standalone return from Scheduled to Collected', () => {
    const state = run(initialState, { type: 'collect', id: 'RET-1001' });
    expect(state.returns[0]!.status).toBe('Collected');
    expect(run(state, { type: 'collect', id: 'RET-1001' })).toBe(state);
  });
  it('seed return is standalone, Scheduled and worth 80 points', () => {
    expect(initialState.returns[0]!).toMatchObject({ id: 'RET-1001', orderId: '', status: 'Scheduled', points: 80 });
  });
  it('pendingPoints counts Scheduled and Collected returns', () => {
    const scheduled = ordered();
    expect(pendingPoints(scheduled)).toBe(RETURN_POINTS * 2);
    const collected = run(scheduled, { type: 'collect', id: 'RET-1001' });
    expect(pendingPoints(collected)).toBe(RETURN_POINTS * 2);
    expect(pendingPoints(run(collected, { type: 'verify', id: 'RET-1001' }))).toBe(RETURN_POINTS);
  });
});

describe('seed data', () => {
  it('carries no demo or sample wording in its labels', () => {
    expect(initialState.returns[0]?.slot).toBe('9:00 am – 12:00 pm');
    expect(initialState.returns[0]?.date).toBe('24 Nov 2026');
  });
});

describe('seed data labels', () => {
  it('names the seeded address plainly', () => {
    expect(sampleAddress.label).toBe('Home');
    expect(sampleAddress.line).toBe('12, Garden Road');
  });
});

describe('stored state', () => {
  it('parses a stored object without session or prefs', () => {
    const { session, prefs, ...stored } = initialState;
    const parsed = stateSchema.parse(JSON.parse(JSON.stringify(stored)));
    expect(parsed.session).toEqual({ signedIn: false, name: '', email: '' });
    expect(parsed.prefs).toEqual({ orderUpdates: true, returnUpdates: true, offers: false });
  });
});

describe('session and preferences', () => {
  it('sign-in sets the session and the profile name and email', () => {
    const state = run(initialState, { type: 'sign-in', name: 'Riya Shah', email: 'riya@example.com' });
    expect(state.session).toEqual({ signedIn: true, name: 'Riya Shah', email: 'riya@example.com' });
    expect(state.profile).toMatchObject({ name: 'Riya Shah', email: 'riya@example.com', phone: initialState.profile.phone });
  });
  it('a login keeps the seeded phone and saved address', () => {
    const state = run(initialState, { type: 'sign-in', name: 'Aarav', email: 'aarav@example.com' });
    expect(state.profile.phone).toBe(initialState.profile.phone);
    expect(state.addresses).toEqual(initialState.addresses);
  });
  it('a new account starts with no phone and no saved addresses', () => {
    const state = run(initialState, { type: 'sign-in', name: 'Riya Shah', email: 'riya@example.com', newAccount: true });
    expect(state.session).toEqual({ signedIn: true, name: 'Riya Shah', email: 'riya@example.com' });
    expect(state.profile).toEqual({ name: 'Riya Shah', email: 'riya@example.com', phone: '' });
    expect(state.addresses).toEqual([]);
  });
  it('profile also updates the session name and email when signed in', () => {
    const signedIn = run(initialState, { type: 'sign-in', name: 'Riya Shah', email: 'riya@example.com' });
    const state = run(signedIn, { type: 'profile', profile: { name: 'Riya S', email: 'riya.s@example.com', phone: '9111111111' } });
    expect(state.session).toEqual({ signedIn: true, name: 'Riya S', email: 'riya.s@example.com' });
    expect(state.profile.phone).toBe('9111111111');
  });
  it('profile leaves a signed-out session empty', () => {
    const state = run(initialState, { type: 'profile', profile: { name: 'Riya S', email: 'riya.s@example.com', phone: '9111111111' } });
    expect(state.session).toEqual({ signedIn: false, name: '', email: '' });
  });
  it('sign-out clears the session', () => {
    const state = run(initialState, { type: 'sign-in', name: 'Riya Shah', email: 'riya@example.com' }, { type: 'sign-out' });
    expect(state.session).toEqual({ signedIn: false, name: '', email: '' });
  });
  it('prefs replaces the preferences', () => {
    const prefs = { orderUpdates: false, returnUpdates: false, offers: true };
    expect(run(initialState, { type: 'prefs', prefs }).prefs).toEqual(prefs);
  });
  it('reset returns to the initial state', () => {
    expect(run(ordered(), { type: 'reset' })).toEqual(initialState);
  });
});

describe('addresses', () => {
  it('save-address keeps an edited address in its original position', () => {
    const second = { ...sampleAddress, id: 'ADDR-2', label: 'Office' };
    const state = run(initialState, { type: 'save-address', address: second }, { type: 'save-address', address: { ...sampleAddress, line: '99, New Road' } });
    expect(state.addresses.map(a => a.id)).toEqual([sampleAddress.id, 'ADDR-2']);
    expect(state.addresses[0]?.line).toBe('99, New Road');
  });
  it('save-address appends a new address', () => {
    const state = run(initialState, { type: 'save-address', address: { ...sampleAddress, id: 'ADDR-3' } });
    expect(state.addresses.map(a => a.id)).toEqual([sampleAddress.id, 'ADDR-3']);
  });
});

describe('cartTotals', () => {
  const wellnessTwice = () => run(initialState, { type: 'add', productId: 'wellness-plus', quantity: 2 });
  it('caps redemption at 100 points', () => {
    expect(cartTotals(wellnessTwice().cart, 500, true)).toMatchObject({ subtotal: 798, redeemed: 100, total: 698 });
  });
  it('caps redemption at 20% of the subtotal', () => {
    expect(cartTotals(withCart('first-aid-kit').cart, 500, true)).toMatchObject({ subtotal: 179, redeemed: 35 });
  });
  it('caps redemption at available points and does nothing when off', () => {
    expect(cartTotals(wellnessTwice().cart, 30, true).redeemed).toBe(30);
    expect(cartTotals(wellnessTwice().cart, 500, false).redeemed).toBe(0);
  });
  it('charges ₹40 shipping under ₹499 and none from ₹499', () => {
    expect(cartTotals(withCart('everyday-care').cart).shipping).toBe(40);
    expect(cartTotals(wellnessTwice().cart).shipping).toBe(0);
    expect(cartTotals([]).shipping).toBe(0);
  });
});

describe('migrateStoredState', () => {
  const old: DemoState = {
    ...initialState,
    returns: [{ ...initialState.returns[0]!, id: 'RET-DEMO-001', date: 'Starting balance' }, makeReturn({ date: 'Sample starting balance' })],
    orders: [makeOrder({ returnId: 'RET-DEMO-001', date: 'Starting balance' })],
    transactions: [
      { id: 'TX-SEED-1', title: 'Sample welcome rewards', date: 'Sample starting balance', points: 240, status: 'Available' },
      { id: 'RET-DEMO-001', title: 'Sample waste return', date: 'Starting balance', points: 80, status: 'Pending' },
      { id: 'TX-SEED-3', title: 'Sample previous redemption', date: 'Starting balance', points: -60, status: 'Redeemed' },
      { id: 'RET-DEMO-001-x', title: 'Waste return RET-DEMO-001', date: '2 Dec 2026', points: 1, status: 'Pending' },
    ],
    cart: [{ productId: 'everyday-care', quantity: 3 }],
    available: 123,
  };
  const migrated = migrateStoredState(old);
  it('rewrites old seed ids, titles and dates', () => {
    expect(migrated.returns.map(r => [r.id, r.date])).toEqual([['RET-1001', '24 Nov 2026'], ['RET-1', '24 Nov 2026']]);
    expect(migrated.orders[0]).toMatchObject({ returnId: 'RET-1001', date: '24 Nov 2026' });
    expect(migrated.transactions.map(t => [t.id, t.title, t.date])).toEqual([
      ['TX-SEED-1', 'Welcome points', '24 Nov 2026'],
      ['RET-1001', 'Waste return RET-1001', '24 Nov 2026'],
      ['TX-SEED-3', 'Used on an earlier order', '24 Nov 2026'],
      ['RET-1001-x', 'Waste return RET-1001', '2 Dec 2026'],
    ]);
  });
  it('keeps the visitor data and is a no-op on current state', () => {
    expect(migrated.cart).toEqual(old.cart);
    expect(migrated.available).toBe(123);
    expect(migrateStoredState(initialState)).toEqual(initialState);
  });
});
