import everyday from '@/assets/everyday.webp';
import wellness from '@/assets/wellness.webp';
import firstAid from '@/assets/first-aid.webp';
import skin from '@/assets/skin.webp';

export const categories = ['Everyday Care', 'Vitamins & Wellness', 'First Aid', 'Skin & Personal Care', 'Family Care'] as const;
export const NOT_COLLECTED_NOTE = 'Not collected. Ask your municipal corporation or a local authorised biomedical waste facility where to take it.';
export type ReturnPart = { part: string; collected: boolean; note: string };
export type Product = { id: string; name: string; category: string; price: number; mrp: number; pack: string; image: string; rx: boolean; description: string; form: string; storage: string; returnParts: ReturnPart[] };
const collected = (part: string, note: string): ReturnPart => ({ part, collected: true, note });
const notCollected = (part: string): ReturnPart => ({ part, collected: false, note: NOT_COLLECTED_NOTE });
const STORAGE = 'Store below 25 °C in a dry place, away from sunlight.';
const tabletParts = [collected('Empty blister strips', 'Collected in your return bag.'), collected('Carton', 'Collected in your return bag.'), collected('Expired tablets in the sealed pack', 'Collected in your return bag.')];
const capsuleParts = [collected('Carton', 'Collected in your return bag.'), notCollected('Glass bottle')];
const kitParts = [collected('Kit box', 'Collected in your return bag.'), notCollected('Used dressings')];
export const products: Product[] = [
  { id: 'everyday-care', name: 'Everyday Care Tablets', category: 'Everyday Care', price: 45, mrp: 55, pack: 'Pack of 10 tablets', image: everyday, rx: false, form: 'Tablets', storage: STORAGE, returnParts: tabletParts, description: 'Everyday Care tablets in a blister strip pack of 10.' },
  { id: 'daily-wellness', name: 'Daily Wellness Capsules', category: 'Vitamins & Wellness', price: 299, mrp: 349, pack: 'Bottle of 30 capsules', image: wellness, rx: false, form: 'Capsules', storage: STORAGE, returnParts: capsuleParts, description: 'A daily wellness supplement: 30 capsules in a glass bottle with a carton.' },
  { id: 'first-aid-kit', name: 'First Aid Kit', category: 'First Aid', price: 179, mrp: 210, pack: 'Kit of 12 pieces', image: firstAid, rx: false, form: 'Kit', storage: STORAGE, returnParts: kitParts, description: 'A compact first aid kit of 12 pieces, with dressings and bandages for the home.' },
  { id: 'gentle-skin', name: 'Gentle Care Cream', category: 'Skin & Personal Care', price: 189, mrp: 225, pack: 'Tube of 100 ml', image: skin, rx: false, form: 'Cream', storage: STORAGE, returnParts: [collected('Carton', 'Collected in your return bag.'), notCollected('Tube')], description: 'A personal care cream in a 100 ml tube.' },
  { id: 'prescription-care', name: 'Everyday Care Forte', category: 'Everyday Care', price: 129, mrp: 155, pack: 'Pack of 10 tablets', image: everyday, rx: true, form: 'Tablets', storage: STORAGE, returnParts: tabletParts, description: 'Everyday Care Forte tablets in a blister strip pack of 10. Upload a valid prescription at checkout.' },
  { id: 'family-care', name: 'First Aid Kit, Family', category: 'Family Care', price: 249, mrp: 290, pack: 'Kit of 24 pieces', image: firstAid, rx: false, form: 'Kit', storage: STORAGE, returnParts: kitParts, description: 'A family first aid kit of 24 pieces, with dressings and bandages for the home.' },
  { id: 'wellness-plus', name: 'Daily Wellness Capsules, 60', category: 'Vitamins & Wellness', price: 399, mrp: 450, pack: 'Bottle of 60 capsules', image: wellness, rx: false, form: 'Capsules', storage: STORAGE, returnParts: capsuleParts, description: 'A daily wellness supplement: 60 capsules in a glass bottle with a carton.' },
];
export const money = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
export const collectionSlots = ['9:00 am – 12:00 pm', '12:00 pm – 3:00 pm', '3:00 pm – 6:00 pm'];
export const wasteTypes = ['Empty medicine cartons', 'Empty non-sharp blister packs', 'Expired tablets in original sealed packs'];
export const excludedItems = ['Needles, syringes and lancets', 'Inhalers and aerosol cans', 'Liquid medicines and creams', 'Cancer medicines', 'Mercury thermometers'];
export const productById = (id: string) => products.find(p => p.id === id);
export function filterProducts(query: string, category: string, prescriptionOnly = false) {
  const normalized = query.trim().toLowerCase();
  return products.filter(p => (!normalized || `${p.name} ${p.category}`.toLowerCase().includes(normalized)) && (!category || category === 'All categories' || p.category === category) && (!prescriptionOnly || p.rx));
}
