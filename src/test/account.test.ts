import { describe, expect, it } from 'vitest';
import { accountTabs, parseTab, validateProfile } from '@/lib/circura/account';
import { validateAddressFields } from '@/lib/circura/checkout';
import { contactTopics, faqGroups, filterFaqGroups, validateContact } from '@/lib/circura/help';
import { RETURN_POINTS } from '@/lib/circura/state';
import { excludedItems, wasteTypes } from '@/lib/circura/catalogue';

describe('parseTab', () => {
  it('keeps a known tab', () => {
    for (const tab of accountTabs) expect(parseTab(tab.id)).toBe(tab.id);
  });
  it('falls back to profile for anything else', () => {
    expect(parseTab('orders ')).toBe('profile');
    expect(parseTab(undefined)).toBe('profile');
    expect(parseTab(3)).toBe('profile');
  });
});

describe('validateProfile', () => {
  const good = { name: 'Aarav Mehta', email: 'aarav@example.com', phone: '9000000000' };
  it('accepts a complete profile', () => expect(validateProfile(good)).toEqual({}));
  it('names each field that is wrong', () => {
    const errors = validateProfile({ name: 'A', email: 'aarav', phone: '12345' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'phone']);
    expect(errors.email).toMatch(/email/i);
    expect(errors.phone).toMatch(/10-digit/);
  });
  it('ignores spaces around the name and email', () => expect(validateProfile({ ...good, name: '  Aa  ', email: ' a@b.co ' })).toEqual({}));
  it('rejects a mobile number that starts with 5', () => expect(validateProfile({ ...good, phone: '5000000000' }).phone).toBeTruthy());
});

describe('validateAddressFields', () => {
  const good = { name: 'Aarav Mehta', phone: '9000000000', line: '12, Garden Road', city: 'Bengaluru', pincode: '560001' };
  it('accepts a good address', () => expect(validateAddressFields(good)).toEqual({}));
  it('flags only the bad fields', () => expect(Object.keys(validateAddressFields({ ...good, pincode: '012345', line: '12' })).sort()).toEqual(['line', 'pincode']));
});

describe('validateContact', () => {
  const good = { name: 'Aarav', email: 'aarav@example.com', topic: contactTopics[0]!, message: 'Where do I find my order?' };
  it('accepts a complete message', () => expect(validateContact(good)).toEqual({}));
  it('asks for each missing part', () => {
    const errors = validateContact({ name: '', email: 'x', topic: '', message: 'short' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'message', 'name', 'topic']);
  });
  it('rejects a topic that is not offered', () => expect(validateContact({ ...good, topic: 'Refunds' }).topic).toBeTruthy());
});

describe('faqGroups', () => {
  const text = faqGroups.flatMap(g => g.items.map(i => `${i.question} ${i.answer}`)).join(' ');
  it('covers ordering, prescriptions, returns and Eco points', () => expect(faqGroups.map(g => g.title)).toEqual(['Ordering', 'Prescriptions', 'Returns and disposal', 'Eco points']));
  it('states the points rules from the code', () => {
    expect(text).toContain(`${RETURN_POINTS} Eco points`);
    expect(text).toContain('at most 100 points');
    expect(text).toContain('20%');
    expect(text).toContain('₹499');
  });
  it('lists every accepted and excluded item and gives no other disposal advice', () => {
    for (const item of [...wasteTypes, ...excludedItems]) expect(text.toLowerCase()).toContain(item.toLowerCase());
    expect(text).toContain('municipal corporation');
    expect(text).toContain('authorised biomedical waste facility');
  });
});

describe('filterFaqGroups', () => {
  const titles = (query: string) => filterFaqGroups(faqGroups, query).map(g => g.title);
  it('returns every group for an empty or blank search', () => {
    expect(filterFaqGroups(faqGroups, '')).toEqual(faqGroups);
    expect(filterFaqGroups(faqGroups, '   ')).toEqual(faqGroups);
  });
  it('matches questions and answers, ignoring case', () => {
    expect(titles('DELIVERY')).toEqual(['Ordering']);
    expect(titles('pharmacist')).toEqual(['Prescriptions']);
  });
  it('keeps only the matching questions and drops groups with none', () => {
    expect(filterFaqGroups(faqGroups, 'zzzz')).toEqual([]);
    const [points] = filterFaqGroups(faqGroups, 'cash value');
    expect(points?.title).toBe('Eco points');
    expect(points?.items.map(i => i.question)).toEqual(['What are Eco points worth?']);
  });
});
