import { describe, expect, it } from 'vitest';
import { collectionSlots, wasteTypes } from '@/lib/circura/catalogue';
import { cartSavings, checkoutSectionsDone, freeDeliveryGap, newId, NEW_ADDRESS, productDeliveryGap, redirectTarget, signInName, validEmail, validateCheckout, type CheckoutForm } from '@/lib/circura/checkout';

const valid: CheckoutForm = {
  addressChoice: 'ADDR-1',
  newAddress: { name: '', phone: '', line: '', city: '', pincode: '' },
  needsPrescription: false,
  prescription: '',
  wasteOn: false,
  wasteTypes: [],
  slot: '',
  packed: false,
  payment: 'UPI',
};

describe('validateCheckout', () => {
  it('accepts a saved address with a payment method', () => {
    expect(validateCheckout(valid)).toEqual({});
  });

  it('asks for a payment method', () => {
    expect(validateCheckout({ ...valid, payment: '' }).payment).toBeTruthy();
  });

  it('checks each field of a new address on its own', () => {
    const errors = validateCheckout({ ...valid, addressChoice: 'new', newAddress: { name: 'A', phone: '12345', line: '12', city: '', pincode: '0123' } });
    expect(Object.keys(errors).sort()).toEqual(['city', 'line', 'name', 'phone', 'pincode']);
  });

  it('accepts a complete new address', () => {
    const newAddress = { name: 'Asha Rao', phone: '9876543210', line: '4 Lake View Road', city: 'Pune', pincode: '411001' };
    expect(validateCheckout({ ...valid, addressChoice: 'new', newAddress })).toEqual({});
  });

  it('requires a pdf, jpg or png prescription only when an item needs one', () => {
    expect(validateCheckout({ ...valid, needsPrescription: true }).prescription).toBeTruthy();
    expect(validateCheckout({ ...valid, needsPrescription: true, prescription: 'scan.docx' }).prescription).toBeTruthy();
    expect(validateCheckout({ ...valid, needsPrescription: true, prescription: 'Scan.PDF' })).toEqual({});
    expect(validateCheckout({ ...valid, prescription: '' })).toEqual({});
  });

  it('requires items, a slot and the packing confirmation when a waste return is added', () => {
    const errors = validateCheckout({ ...valid, wasteOn: true });
    expect(Object.keys(errors).sort()).toEqual(['packed', 'slot', 'wasteTypes']);
    const ok = validateCheckout({ ...valid, wasteOn: true, wasteTypes: wasteTypes.slice(0, 1), slot: collectionSlots.at(0) ?? '', packed: true });
    expect(ok).toEqual({});
  });

  it('ignores waste return fields when the return is off', () => {
    expect(validateCheckout({ ...valid, wasteOn: false, packed: false })).toEqual({});
  });
});

describe('newId', () => {
  it('builds a prefix and six digits', () => {
    expect(newId('CIR', () => 0)).toBe('CIR-100000');
    expect(newId('RET', () => 0.999999)).toMatch(/^RET-\d{6}$/);
  });
});

describe('redirectTarget', () => {
  it('keeps same-site paths and falls back otherwise', () => {
    expect(redirectTarget('/checkout')).toBe('/checkout');
    expect(redirectTarget('/shop?q=a')).toBe('/shop?q=a');
    expect(redirectTarget(undefined)).toBe('/account');
    expect(redirectTarget('https://evil.example')).toBe('/account');
    expect(redirectTarget('//evil.example')).toBe('/account');
    expect(redirectTarget('/\\evil.example')).toBe('/account');
  });
});

describe('sign-in helpers', () => {
  const profile = { name: 'Aarav Mehta', email: 'aarav@example.com' };
  it('uses the profile name for the profile email and the email start otherwise', () => {
    expect(signInName('Aarav@Example.com', profile)).toBe('Aarav Mehta');
    expect(signInName(' meera.k@mail.in ', profile)).toBe('meera.k');
  });
  it('checks the shape of an email', () => {
    expect(validEmail('a@b.co')).toBe(true);
    expect(validEmail('a@b')).toBe(false);
    expect(validEmail('a b@c.co')).toBe(false);
  });
});

describe('cartSavings', () => {
  it('adds up MRP minus price over every line', () => {
    expect(cartSavings([{ productId: 'everyday-care', quantity: 3 }, { productId: 'daily-wellness', quantity: 1 }])).toBe(10 * 3 + 50);
  });
  it('is zero for an empty cart and ignores unknown products', () => {
    expect(cartSavings([])).toBe(0);
    expect(cartSavings([{ productId: 'nope', quantity: 2 }])).toBe(0);
  });
});

describe('freeDeliveryGap', () => {
  it('is the rupees still needed to reach free delivery', () => {
    expect(freeDeliveryGap(45)).toBe(454);
    expect(freeDeliveryGap(498)).toBe(1);
  });
  it('is zero once the subtotal reaches the threshold', () => {
    expect(freeDeliveryGap(499)).toBe(0);
    expect(freeDeliveryGap(900)).toBe(0);
  });
});

describe('productDeliveryGap', () => {
  it('adds the stepper quantity when the product is not in the cart yet', () => {
    expect(productDeliveryGap([], 'everyday-care', 1)).toBe(454);
    expect(productDeliveryGap([], 'everyday-care', 2)).toBe(409);
    expect(productDeliveryGap([{ productId: 'first-aid-kit', quantity: 1 }], 'everyday-care', 1)).toBe(275);
  });
  it('uses the cart subtotal alone once the product is in the cart', () => {
    expect(productDeliveryGap([{ productId: 'everyday-care', quantity: 1 }], 'everyday-care', 1)).toBe(454);
    expect(productDeliveryGap([{ productId: 'everyday-care', quantity: 1 }], 'everyday-care', 5)).toBe(454);
  });
  it('is zero at the free delivery threshold', () => {
    expect(productDeliveryGap([], 'daily-wellness', 2)).toBe(0);
  });
});

describe('checkoutStepDone', () => {
  it('marks each section done only when its own fields are valid', () => {
    expect(checkoutSectionsDone({ ...valid, payment: '' })).toEqual({ address: true, prescription: true, waste: true, payment: false });
    expect(checkoutSectionsDone({ ...valid, addressChoice: NEW_ADDRESS })).toMatchObject({ address: false });
    expect(checkoutSectionsDone({ ...valid, needsPrescription: true })).toMatchObject({ prescription: false });
    expect(checkoutSectionsDone({ ...valid, wasteOn: true })).toMatchObject({ waste: false });
    expect(checkoutSectionsDone({ ...valid, wasteOn: true, wasteTypes: [wasteTypes[0]!], slot: collectionSlots[0]!, packed: true })).toMatchObject({ waste: true });
  });
});
