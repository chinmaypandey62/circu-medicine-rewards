import { describe, expect, it } from 'vitest';
import { categories, products } from '@/lib/circura/catalogue';
import { initialState, reducer } from '@/lib/circura/state';

const NOT_COLLECTED = 'Not collected. Ask your municipal corporation or a local authorised biomedical waste facility where to take it.';

describe('catalogue', () => {
  it('lists seven products with unique ids and names', () => {
    expect(products).toHaveLength(7);
    expect(new Set(products.map(p => p.id)).size).toBe(7);
    expect(new Set(products.map(p => p.name)).size).toBe(7);
  });
  it('has a product in every category and a category for every product', () => {
    for (const category of categories) expect(products.some(p => p.category === category)).toBe(true);
    for (const product of products) expect(categories).toContain(product.category);
  });
  it('says only the agreed sentence for parts that are not collected', () => {
    for (const product of products) {
      expect(product.returnParts.length).toBeGreaterThan(0);
      for (const part of product.returnParts) {
        if (!part.collected) expect(part.note).toBe(NOT_COLLECTED);
      }
    }
  });
  it('gives every product a form and a storage line', () => {
    for (const product of products) {
      expect(product.form).toBeTruthy();
      expect(product.storage).toBeTruthy();
    }
  });
});

describe('add with a quantity', () => {
  it('adds the whole quantity in one action', () => {
    expect(reducer(initialState, { type: 'add', productId: 'everyday-care', quantity: 3 }).cart).toEqual([{ productId: 'everyday-care', quantity: 3 }]);
  });
  it('adds to a line that is already in the cart and caps it at 99', () => {
    const once = reducer(initialState, { type: 'add', productId: 'everyday-care', quantity: 4 });
    expect(reducer(once, { type: 'add', productId: 'everyday-care', quantity: 2 }).cart[0]!.quantity).toBe(6);
    expect(reducer(once, { type: 'add', productId: 'everyday-care', quantity: 500 }).cart[0]!.quantity).toBe(99);
  });
  it('still adds one when no quantity is given', () => {
    expect(reducer(initialState, { type: 'add', productId: 'everyday-care' }).cart[0]!.quantity).toBe(1);
  });
});
