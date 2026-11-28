import { describe, expect, it } from 'vitest';
import { wasteTypes } from '@/lib/circura/catalogue';
import { returnAction, returnImpact, returnSteps, validateReturn, type ReturnForm } from '@/lib/circura/returns';
import { RETURN_POINTS, sampleAddress, type DemoOrder, type WasteReturn } from '@/lib/circura/state';

const entry = (id: string, status: WasteReturn['status'], types: string[]): WasteReturn => ({ id, orderId: '', types, slot: '9:00 am – 12:00 pm', address: sampleAddress, points: RETURN_POINTS, status, date: '1 Dec 2026' });

describe('returnSteps', () => {
  it('marks only Requested as done while scheduled', () => {
    expect(returnSteps('Scheduled').map(s => s.done)).toEqual([true, false, false, false]);
  });
  it('marks Collected as done once collected', () => {
    expect(returnSteps('Collected').map(s => s.done)).toEqual([true, true, false, false]);
  });
  it('completes verification and disposal together at Verified', () => {
    expect(returnSteps('Verified').map(s => s.done)).toEqual([true, true, true, true]);
  });
  it('names the four steps', () => {
    expect(returnSteps('Scheduled').map(s => s.label)).toEqual(['Requested', 'Collected', 'Verified, points credited', 'Sent for authorised disposal']);
  });
});

describe('returnImpact', () => {
  it('counts only verified returns and the item types in them', () => {
    const impact = returnImpact([
      entry('A', 'Verified', [wasteTypes[0]!, wasteTypes[1]!]),
      entry('B', 'Verified', [wasteTypes[0]!]),
      entry('C', 'Collected', [wasteTypes[2]!]),
      entry('D', 'Scheduled', [wasteTypes[2]!]),
    ]);
    expect(impact.verified).toBe(2);
    expect(impact.types).toEqual([{ type: wasteTypes[0], count: 2 }, { type: wasteTypes[1], count: 1 }]);
  });
  it('is empty without verified returns', () => {
    expect(returnImpact([entry('A', 'Scheduled', [wasteTypes[0]!])])).toEqual({ verified: 0, types: [] });
  });
});

const valid: ReturnForm = { addressChoice: 'ADDR-1', newAddress: { name: '', phone: '', line: '', city: '', pincode: '' }, wasteTypes: [wasteTypes[0]!], slot: '9:00 am – 12:00 pm', packed: true };

describe('validateReturn', () => {
  it('accepts a saved address, an item, a slot and the packed-bag confirmation', () => {
    expect(validateReturn(valid)).toEqual({});
  });
  it('asks for an item, a slot and the packed-bag confirmation', () => {
    expect(Object.keys(validateReturn({ ...valid, wasteTypes: [], slot: '', packed: false })).sort()).toEqual(['packed', 'slot', 'wasteTypes']);
  });
  it('checks a new address and never reports a prescription or payment error', () => {
    const errors = validateReturn({ ...valid, addressChoice: 'new' });
    expect(Object.keys(errors).sort()).toEqual(['city', 'line', 'name', 'phone', 'pincode']);
  });
});

describe('returnAction', () => {
  const order = (status: DemoOrder['status']): DemoOrder => ({ id: 'ORD-1', date: 'today', items: [], address: sampleAddress, payment: 'UPI', prescription: '', subtotal: 0, shipping: 0, redeemed: 0, total: 0, status, returnId: 'RET-1' });
  const linked = (status: WasteReturn['status']): WasteReturn => ({ ...entry('RET-1', status, []), orderId: 'ORD-1' });
  it('sends a Scheduled return with an undelivered order to that order', () => {
    expect(returnAction(linked('Scheduled'), [order('Confirmed')])).toBe('go-to-order');
  });
  it('offers collection for a Scheduled return whose order is already Delivered', () => {
    expect(returnAction(linked('Scheduled'), [order('Delivered')])).toBe('collect');
  });
  it('offers collection for a standalone Scheduled return', () => {
    expect(returnAction(entry('RET-2', 'Scheduled', []), [])).toBe('collect');
  });
  it('offers verification once Collected and nothing once Verified', () => {
    expect(returnAction(linked('Collected'), [order('Delivered')])).toBe('verify');
    expect(returnAction(linked('Verified'), [order('Delivered')])).toBe('none');
  });
});
