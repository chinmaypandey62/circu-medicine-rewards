import { paymentMethods, validateCheckout, type CheckoutErrors, type NewAddress } from './checkout';
import type { DemoOrder, WasteReturn } from './state';

export type ReturnStatus = WasteReturn['status'];

/** The four steps a return goes through. Verification and disposal complete together. */
export function returnSteps(status: ReturnStatus) {
  const collected = status !== 'Scheduled';
  const verified = status === 'Verified';
  return [
    { label: 'Requested', done: true },
    { label: 'Collected', done: collected },
    { label: 'Verified, points credited', done: verified },
    { label: 'Sent for authorised disposal', done: verified },
  ];
}

/** What the person can do next with a return: verify it, collect it, go to its undelivered order, or nothing. */
export function returnAction(entry: WasteReturn, orders: DemoOrder[]): 'verify' | 'collect' | 'go-to-order' | 'none' {
  if (entry.status === 'Collected') return 'verify';
  if (entry.status === 'Verified') return 'none';
  const order = entry.orderId ? orders.find(o => o.id === entry.orderId) : undefined;
  return order && order.status !== 'Delivered' ? 'go-to-order' : 'collect';
}

/** Verified returns and how many of them included each item type, in first-seen order. */
export function returnImpact(returns: WasteReturn[]) {
  const verified = returns.filter(r => r.status === 'Verified');
  const counts = new Map<string, number>();
  for (const r of verified) for (const type of r.types) counts.set(type, (counts.get(type) ?? 0) + 1);
  return { verified: verified.length, types: [...counts].map(([type, count]) => ({ type, count })) };
}

export type ReturnForm = { addressChoice: string; newAddress: NewAddress; wasteTypes: string[]; slot: string; packed: boolean };
export type ReturnField = 'name' | 'phone' | 'line' | 'city' | 'pincode' | 'wasteTypes' | 'slot' | 'packed';
export type ReturnErrors = Partial<Record<ReturnField, string>>;
/** Order in which fields appear on the page, so the first error can take focus. */
export const returnFieldOrder: ReturnField[] = ['name', 'phone', 'line', 'city', 'pincode', 'wasteTypes', 'slot', 'packed'];

/** The checkout rules for the address and the waste return, without the prescription and payment parts. */
export function validateReturn(form: ReturnForm): ReturnErrors {
  const errors: CheckoutErrors = validateCheckout({ ...form, needsPrescription: false, prescription: '', wasteOn: true, payment: paymentMethods[0] });
  delete errors.prescription;
  delete errors.payment;
  return errors;
}
