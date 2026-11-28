import { z } from 'zod';
import { productById } from './catalogue';

const addressSchema = z.object({ id: z.string(), label: z.string(), name: z.string(), phone: z.string(), line: z.string(), city: z.string(), pincode: z.string() });
const cartLineSchema = z.object({ productId: z.string(), quantity: z.number().int().min(1).max(99) });
const returnSchema = z.object({ id: z.string(), orderId: z.string(), types: z.array(z.string()), slot: z.string(), address: addressSchema, points: z.number().nonnegative(), status: z.enum(['Scheduled', 'Collected', 'Verified']), date: z.string() });
const orderSchema = z.object({ id: z.string(), date: z.string(), items: z.array(cartLineSchema), address: addressSchema, payment: z.string(), prescription: z.string(), subtotal: z.number(), shipping: z.number(), redeemed: z.number(), total: z.number(), status: z.enum(['Confirmed', 'Delivered']), returnId: z.string() });
const transactionSchema = z.object({ id: z.string(), title: z.string(), date: z.string(), points: z.number(), status: z.enum(['Available', 'Pending', 'Redeemed']) });
const sessionSchema = z.object({ signedIn: z.boolean(), name: z.string(), email: z.string() });
const prefsSchema = z.object({ orderUpdates: z.boolean(), returnUpdates: z.boolean(), offers: z.boolean() });
export const stateSchema = z.object({ version: z.literal(1), cart: z.array(cartLineSchema), profile: z.object({ name: z.string(), email: z.string(), phone: z.string() }), addresses: z.array(addressSchema), orders: z.array(orderSchema), returns: z.array(returnSchema), available: z.number().nonnegative(), redeemed: z.number().nonnegative(), transactions: z.array(transactionSchema), session: sessionSchema.default({ signedIn: false, name: '', email: '' }), prefs: prefsSchema.default({ orderUpdates: true, returnUpdates: true, offers: false }) });
export const RETURN_POINTS = 80;
export const FREE_DELIVERY_FROM = 499;
export type Address = z.infer<typeof addressSchema>;
export type CartLine = z.infer<typeof cartLineSchema>;
export type WasteReturn = z.infer<typeof returnSchema>;
export type DemoOrder = z.infer<typeof orderSchema>;
export type DemoState = z.infer<typeof stateSchema>;
export const sampleAddress: Address = { id: 'ADDR-DEMO-1', label: 'Home', name: 'Aarav Mehta', phone: '9000000000', line: '12, Garden Road', city: 'Bengaluru', pincode: '560001' };
export const initialState: DemoState = {
  version: 1, cart: [], profile: { name: 'Aarav Mehta', email: 'aarav@example.com', phone: '9000000000' }, addresses: [sampleAddress], orders: [],
  returns: [{ id: 'RET-1001', orderId: '', types: ['Empty medicine cartons'], slot: '9:00 am – 12:00 pm', address: sampleAddress, points: RETURN_POINTS, status: 'Scheduled', date: '24 Nov 2026' }],
  available: 240, redeemed: 60,
  session: { signedIn: false, name: '', email: '' }, prefs: { orderUpdates: true, returnUpdates: true, offers: false },
  transactions: [
    { id: 'TX-SEED-1', title: 'Welcome points', date: '24 Nov 2026', points: 240, status: 'Available' },
    { id: 'RET-1001', title: 'Waste return RET-1001', date: '24 Nov 2026', points: 80, status: 'Pending' },
    { id: 'TX-SEED-3', title: 'Used on an earlier order', date: '24 Nov 2026', points: -60, status: 'Redeemed' },
  ],
};
const OLD_RETURN_ID = 'RET-DEMO-001';
const OLD_TITLES: Record<string, string> = { 'Sample welcome rewards': 'Welcome points', 'Sample waste return': 'Waste return RET-1001', 'Sample previous redemption': 'Used on an earlier order' };
const fixId = (id: string) => id.replaceAll(OLD_RETURN_ID, 'RET-1001');
const fixDate = (date: string) => date === 'Starting balance' || date === 'Sample starting balance' ? '24 Nov 2026' : date;
/** Rewrites the wording of older saved seed rows so a returning visitor keeps their data but sees the current text. */
export function migrateStoredState(state: DemoState): DemoState {
  return {
    ...state,
    returns: state.returns.map(r => ({ ...r, id: fixId(r.id), orderId: fixId(r.orderId), date: fixDate(r.date) })),
    orders: state.orders.map(o => ({ ...o, returnId: fixId(o.returnId), date: fixDate(o.date) })),
    transactions: state.transactions.map(t => ({ ...t, id: fixId(t.id), title: OLD_TITLES[t.title] ?? fixId(t.title), date: fixDate(t.date) })),
  };
}
export function cartTotals(cart: CartLine[], available = 0, useRewards = false) {
  const subtotal = cart.reduce((sum, line) => sum + (productById(line.productId)?.price ?? 0) * line.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : 40;
  const redeemed = useRewards ? Math.min(available, 100, Math.floor(subtotal * 0.2)) : 0;
  return { subtotal, shipping, redeemed, total: subtotal + shipping - redeemed };
}
export type Action =
  | { type: 'hydrate'; state: DemoState }
  | { type: 'add'; productId: string; quantity?: number }
  | { type: 'quantity'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'profile'; profile: DemoState['profile'] }
  | { type: 'save-address'; address: Address }
  | { type: 'delete-address'; id: string }
  | { type: 'order'; order: DemoOrder; wasteReturn?: WasteReturn }
  | { type: 'return'; wasteReturn: WasteReturn }
  | { type: 'collect'; id: string }
  | { type: 'verify'; id: string }
  | { type: 'deliver'; id: string }
  | { type: 'sign-in'; name: string; email: string; newAccount?: boolean }
  | { type: 'sign-out' }
  | { type: 'prefs'; prefs: DemoState['prefs'] }
  | { type: 'reset' };
function addReturn(state: DemoState, wasteReturn: WasteReturn): DemoState {
  if (state.returns.some(r => r.id === wasteReturn.id)) return state;
  return { ...state, returns: [wasteReturn, ...state.returns], transactions: [{ id: wasteReturn.id, title: `Waste return · ${wasteReturn.id}`, points: wasteReturn.points, date: wasteReturn.date, status: 'Pending' }, ...state.transactions] };
}
export function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case 'hydrate': return action.state;
    case 'add': {
      if (!productById(action.productId)) return state;
      const amount = Math.max(1, Math.floor(action.quantity ?? 1));
      const found = state.cart.find(l => l.productId === action.productId);
      return { ...state, cart: found ? state.cart.map(l => l.productId === action.productId ? { ...l, quantity: Math.min(99, l.quantity + amount) } : l) : [...state.cart, { productId: action.productId, quantity: Math.min(99, amount) }] };
    }
    case 'quantity': return { ...state, cart: state.cart.map(l => l.productId === action.productId ? { ...l, quantity: Math.min(99, Math.max(1, Math.floor(action.quantity))) } : l) };
    case 'remove': return { ...state, cart: state.cart.filter(l => l.productId !== action.productId) };
    case 'profile': return { ...state, profile: action.profile, session: state.session.signedIn ? { ...state.session, name: action.profile.name, email: action.profile.email } : state.session };
    case 'save-address': return { ...state, addresses: state.addresses.some(a => a.id === action.address.id) ? state.addresses.map(a => a.id === action.address.id ? action.address : a) : [...state.addresses, action.address] };
    case 'delete-address': return { ...state, addresses: state.addresses.filter(a => a.id !== action.id) };
    case 'return': return addReturn(state, action.wasteReturn);
    case 'order': {
      if (state.orders.some(o => o.id === action.order.id)) return state;
      if (!state.cart.length || action.order.redeemed > state.available) return state;
      const next: DemoState = { ...state, cart: [], orders: [action.order, ...state.orders], available: state.available - action.order.redeemed, redeemed: state.redeemed + action.order.redeemed, transactions: action.order.redeemed ? [{ id: `TX-${action.order.id}`, title: `Order ${action.order.id}`, date: action.order.date, points: -action.order.redeemed, status: 'Redeemed' }, ...state.transactions] : state.transactions };
      return action.wasteReturn ? addReturn(next, action.wasteReturn) : next;
    }
    case 'collect': {
      const entry = state.returns.find(r => r.id === action.id);
      if (!entry || entry.status !== 'Scheduled') return state;
      if (entry.orderId && state.orders.find(o => o.id === entry.orderId)?.status !== 'Delivered') return state;
      return { ...state, returns: state.returns.map(r => r.id === action.id ? { ...r, status: 'Collected' } : r) };
    }
    case 'verify': {
      const entry = state.returns.find(r => r.id === action.id);
      if (!entry || entry.status !== 'Collected') return state;
      return { ...state, available: state.available + entry.points, returns: state.returns.map(r => r.id === action.id ? { ...r, status: 'Verified' } : r), transactions: state.transactions.map(t => t.id === action.id ? { ...t, status: 'Available' } : t) };
    }
    case 'deliver': {
      const order = state.orders.find(o => o.id === action.id);
      if (!order || order.status !== 'Confirmed') return state;
      return { ...state, orders: state.orders.map(o => o.id === action.id ? { ...o, status: 'Delivered' } : o), returns: state.returns.map(r => r.orderId === order.id && r.status === 'Scheduled' ? { ...r, status: 'Collected' } : r) };
    }
    case 'sign-in': {
      const session = { signedIn: true, name: action.name, email: action.email };
      // A new account starts without the seeded persona's phone number and saved addresses.
      if (action.newAccount) return { ...state, session, profile: { name: action.name, email: action.email, phone: '' }, addresses: [] };
      return { ...state, session, profile: { ...state.profile, name: action.name, email: action.email } };
    }
    case 'sign-out': return { ...state, session: { signedIn: false, name: '', email: '' } };
    case 'prefs': return { ...state, prefs: action.prefs };
    case 'reset': return initialState;
  }
}
export const pendingPoints = (state: DemoState) => state.returns.reduce((sum, r) => sum + (r.status !== 'Verified' ? r.points : 0), 0);
export function validAddress(address: Omit<Address, 'id' | 'label'>) {
  return address.name.trim().length >= 2 && /^[6-9]\d{9}$/.test(address.phone) && address.line.trim().length >= 5 && address.city.trim().length >= 2 && /^[1-9]\d{5}$/.test(address.pincode);
}
