import everyday from '@/assets/everyday.webp';
import wellness from '@/assets/wellness.webp';
import firstAid from '@/assets/first-aid.webp';
import skin from '@/assets/skin.webp';

export const categories = ['Everyday Care', 'Vitamins & Wellness', 'First Aid', 'Skin & Personal Care', 'Family Care', 'Health Devices'] as const;
export type Product = { id: string; name: string; category: string; price: number; mrp: number; pack: string; image: string; rx: boolean; description: string };
export const products: Product[] = [
  { id: 'everyday-care', name: 'CuraRelief Tablets', category: 'Everyday Care', price: 45, mrp: 55, pack: 'Sample pack · 10 tablets', image: everyday, rx: false, description: 'A fictional everyday-care product for exploring the CIRCURA shopping experience. This sample is not a real medicine and has no clinical use.' },
  { id: 'daily-wellness', name: 'VitaCircle Daily', category: 'Vitamins & Wellness', price: 299, mrp: 349, pack: 'Sample bottle · 30 capsules', image: wellness, rx: false, description: 'A fictional wellness bottle with recyclable outer packaging. Sample catalogue information only; no health benefits or dosage are claimed.' },
  { id: 'first-aid-kit', name: 'CareKit First Aid', category: 'First Aid', price: 179, mrp: 210, pack: 'Sample kit · 12 pieces', image: firstAid, rx: false, description: 'A fictional first-aid kit with sample dressings and bandages. Included only to demonstrate catalogue and ordering interactions.' },
  { id: 'gentle-skin', name: 'CuraSoft Skin Care', category: 'Skin & Personal Care', price: 189, mrp: 225, pack: 'Sample tube · 100 ml', image: skin, rx: false, description: 'A fictional personal-care product in a minimal tube. The product and its contents are illustrative, with no treatment claims.' },
  { id: 'prescription-care', name: 'CuraScript Care', category: 'Everyday Care', price: 129, mrp: 155, pack: 'Sample pack · 10 tablets', image: everyday, rx: true, description: 'A fictional prescription-only sample used to demonstrate a prescription upload. No real prescription is reviewed or approved.' },
  { id: 'family-care', name: 'Circle Family Essentials', category: 'Family Care', price: 249, mrp: 290, pack: 'Sample family-care kit', image: firstAid, rx: false, description: 'A fictional family-care kit, created for this prototype. Not intended for real-world healthcare use.' },
  { id: 'wellness-plus', name: 'VitaCircle Essentials', category: 'Vitamins & Wellness', price: 399, mrp: 450, pack: 'Sample bottle · 60 capsules', image: wellness, rx: false, description: 'An illustrative wellness product. This is a sample listing, not a real supplement or a recommendation.' },
  { id: 'health-device', name: 'CircleCheck Care Kit', category: 'Health Devices', price: 549, mrp: 650, pack: 'Sample device kit', image: firstAid, rx: false, description: 'An illustrative health-device kit used for the demo catalogue. The packaging image is representative; no real device is supplied.' },
];
export const money = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
export const collectionSlots = ['Demo slot A · 9:00 am – 12:00 pm', 'Demo slot B · 12:00 pm – 3:00 pm', 'Demo slot C · 3:00 pm – 6:00 pm'];
export const wasteTypes = ['Empty medicine cartons', 'Empty non-sharp blister packs', 'Expired tablets in original sealed packs'];
export const excludedItems = ['Needles, syringes and lancets', 'Inhalers and aerosol cans', 'Liquid medicines and creams', 'Cancer medicines', 'Mercury thermometers'];
export const productById = (id: string) => products.find(p => p.id === id);
export function filterProducts(query: string, category: string, prescriptionOnly = false) {
  const normalized = query.trim().toLowerCase();
  return products.filter(p => (!normalized || `${p.name} ${p.category}`.toLowerCase().includes(normalized)) && (!category || category === 'All categories' || p.category === category) && (!prescriptionOnly || p.rx));
}
