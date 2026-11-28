import { validEmail } from './checkout';

export const accountTabs = [
  { id: 'profile', label: 'Profile' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'orders', label: 'Orders' },
  { id: 'returns', label: 'Returns' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy and settings' },
] as const;
export type AccountTab = (typeof accountTabs)[number]['id'];

/** The tab named in `?tab=`, or the profile tab when the value is missing or unknown. */
export function parseTab(value: unknown): AccountTab {
  return accountTabs.find(tab => tab.id === value)?.id ?? 'profile';
}

export type Profile = { name: string; email: string; phone: string };
export type ProfileErrors = Partial<Record<keyof Profile, string>>;

export function validateProfile(profile: Profile): ProfileErrors {
  const errors: ProfileErrors = {};
  if (profile.name.trim().length < 2) errors.name = 'Enter your full name, at least 2 letters.';
  if (!validEmail(profile.email)) errors.email = 'Enter your email, for example name@example.com.';
  if (!/^[6-9]\d{9}$/.test(profile.phone)) errors.phone = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
  return errors;
}
