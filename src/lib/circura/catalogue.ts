import everyday from '@/assets/everyday.webp';
import wellness from '@/assets/wellness.webp';
import firstAid from '@/assets/first-aid.webp';
import skin from '@/assets/skin.webp';

export const categories = ['Everyday Care', 'Vitamins & Wellness', 'First Aid', 'Skin & Personal Care', 'Family Care', 'Health Devices'] as const;
export type Product = { id: string; name: string; category: string; price: number; mrp: number; pack: string; image: string; rx: boolean; description: string };
export const products: Product[] = [
  { id: 'everyday-care', name: 'CuraRelief Tablets', category: 'Everyday Care', price: 45, mrp: 55, pack: 'Pack of 10 tablets', image: everyday, rx: false, description: 'Everyday-care tablets in a strip pack of 10. Read the label, and ask your pharmacist if you are unsure.' },
  { id: 'daily-wellness', name: 'VitaCircle Daily', category: 'Vitamins & Wellness', price: 299, mrp: 349, pack: 'Bottle of 30 capsules', image: wellness, rx: false, description: 'A daily wellness supplement: 30 capsules in a glass bottle with recyclable outer packaging.' },
  { id: 'first-aid-kit', name: 'CareKit First Aid', category: 'First Aid', price: 179, mrp: 210, pack: 'Kit of 12 pieces', image: firstAid, rx: false, description: 'A compact first-aid kit of 12 pieces, with dressings and bandages for the home.' },
  { id: 'gentle-skin', name: 'CuraSoft Skin Care', category: 'Skin & Personal Care', price: 189, mrp: 225, pack: 'Tube of 100 ml', image: skin, rx: false, description: 'A personal-care cream in a 100 ml tube.' },
  { id: 'prescription-care', name: 'CuraScript Care', category: 'Everyday Care', price: 129, mrp: 155, pack: 'Pack of 10 tablets', image: everyday, rx: true, description: 'A prescription medicine in a pack of 10 tablets. Upload a valid prescription at checkout.' },
  { id: 'family-care', name: 'Circle Family Essentials', category: 'Family Care', price: 249, mrp: 290, pack: 'Family-care kit', image: firstAid, rx: false, description: 'A family-care kit of everyday essentials for the home.' },
  { id: 'wellness-plus', name: 'VitaCircle Essentials', category: 'Vitamins & Wellness', price: 399, mrp: 450, pack: 'Bottle of 60 capsules', image: wellness, rx: false, description: 'A wellness supplement: 60 capsules in a glass bottle.' },
  { id: 'health-device', name: 'CircleCheck Care Kit', category: 'Health Devices', price: 549, mrp: 650, pack: 'Device kit', image: firstAid, rx: false, description: 'A health-device kit for checks at home.' },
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
