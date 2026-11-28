import { productById } from './catalogue';
import { FREE_DELIVERY_FROM, validAddress, type Address, type CartLine } from './state';

export const paymentMethods = ['UPI', 'Card', 'Cash on delivery'] as const;
export const NEW_ADDRESS = 'new';

export type NewAddress = Omit<Address, 'id' | 'label'>;
export type CheckoutForm = {
  addressChoice: string;
  newAddress: NewAddress;
  needsPrescription: boolean;
  prescription: string;
  wasteOn: boolean;
  wasteTypes: string[];
  slot: string;
  packed: boolean;
  payment: string;
};
export type CheckoutField = 'name' | 'phone' | 'line' | 'city' | 'pincode' | 'prescription' | 'wasteTypes' | 'slot' | 'packed' | 'payment';
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

/** Order in which fields appear on the page, so the first error can take focus. */
export const checkoutFieldOrder: CheckoutField[] = ['name', 'phone', 'line', 'city', 'pincode', 'prescription', 'wasteTypes', 'slot', 'packed', 'payment'];

const goodAddress: NewAddress = { name: 'Aa', phone: '9000000000', line: '12345', city: 'Aa', pincode: '560001' };

/** One message per wrong address field, each saying what to type. */
export function validateAddressFields(a: NewAddress): CheckoutErrors {
  const errors: CheckoutErrors = {};
  const ok = (field: keyof NewAddress) => validAddress({ ...goodAddress, [field]: a[field] });
  if (!ok('name')) errors.name = 'Enter the full name, at least 2 letters.';
  if (!ok('phone')) errors.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
  if (!ok('line')) errors.line = 'Enter the house number and street, at least 5 characters.';
  if (!ok('city')) errors.city = 'Enter the city, at least 2 letters.';
  if (!ok('pincode')) errors.pincode = 'Enter a 6-digit pincode that does not start with 0.';
  return errors;
}

export function validateCheckout(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = form.addressChoice === NEW_ADDRESS ? validateAddressFields(form.newAddress) : {};
  if (form.needsPrescription && !/\.(pdf|jpe?g|png)$/i.test(form.prescription)) errors.prescription = form.prescription ? 'Choose a PDF, JPG or PNG file.' : 'Upload a prescription as a PDF, JPG or PNG file.';
  if (form.wasteOn) {
    if (!form.wasteTypes.length) errors.wasteTypes = 'Choose at least one item to return.';
    if (!form.slot) errors.slot = 'Choose a collection slot.';
    if (!form.packed) errors.packed = 'Confirm the items are packed in a closed bag, away from children.';
  }
  if (!paymentMethods.some(m => m === form.payment)) errors.payment = 'Choose a payment method.';
  return errors;
}

/** Which checkout sections are complete. The waste return counts as done when it is off. */
export function checkoutSectionsDone(form: CheckoutForm) {
  const errors = validateCheckout(form);
  const none = (...fields: CheckoutField[]) => fields.every(field => !errors[field]);
  return {
    address: none('name', 'phone', 'line', 'city', 'pincode'),
    prescription: none('prescription'),
    waste: none('wasteTypes', 'slot', 'packed'),
    payment: none('payment'),
  };
}

/** Rupees saved against MRP across the cart. */
export const cartSavings = (cart: CartLine[]) => cart.reduce((sum, line) => { const p = productById(line.productId); return sum + (p ? (p.mrp - p.price) * line.quantity : 0); }, 0);

/** Rupees still needed for free delivery; zero once reached. */
export const freeDeliveryGap = (subtotal: number) => Math.max(0, FREE_DELIVERY_FROM - subtotal);

/** Rupees still needed for free delivery on the product page. Counts the stepper quantity only while the product is not in the cart yet; once it is, the cart subtotal already holds it. */
export function productDeliveryGap(cart: CartLine[], productId: string, quantity: number) {
  const price = productById(productId)?.price ?? 0;
  const inCart = cart.some(line => line.productId === productId);
  const subtotal = cart.reduce((sum, line) => sum + (productById(line.productId)?.price ?? 0) * line.quantity, 0);
  return freeDeliveryGap(inCart ? subtotal : subtotal + price * quantity);
}

/** An id such as CIR-123456: a prefix and six digits that never start with 0. */
export function newId(prefix: string, random: () => number = Math.random) {
  return `${prefix}-${100000 + Math.floor(random() * 900000)}`;
}

/** Only same-site paths are followed after sign-in. */
export function redirectTarget(redirect: string | undefined) {
  return redirect && /^\/(?![/\\])/.test(redirect) ? redirect : '/account';
}

export const orderDate = (date = new Date()) => date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

/** The profile name when the email is the profile's, otherwise the part of the email before the @. */
export function signInName(email: string, profile: { name: string; email: string }) {
  const clean = email.trim();
  return clean.toLowerCase() === profile.email.toLowerCase() && profile.name.trim() ? profile.name : clean.split('@')[0] ?? clean;
}
