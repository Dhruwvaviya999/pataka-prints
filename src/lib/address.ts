import type { Address } from '../types';

export type AddressFields = Omit<Address, 'id'>;
export type AddressErrors = Partial<Record<keyof AddressFields, string>>;

export const EMPTY_ADDRESS: AddressFields = {
  name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  type: 'Home',
};

export function validateAddress(a: AddressFields): AddressErrors {
  const errors: AddressErrors = {};
  const phone = a.phone.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');

  if (a.name.trim().length < 2) errors.name = 'Enter the full name of the person receiving the order.';
  if (!phone) errors.phone = 'Enter a mobile number so the courier can reach you.';
  else if (!/^\d{10}$/.test(phone)) errors.phone = 'Mobile numbers are 10 digits long.';
  else if (!/^[6-9]/.test(phone)) errors.phone = 'Indian mobile numbers start with 6, 7, 8 or 9.';
  if (a.line1.trim().length < 5) errors.line1 = 'Add your flat or house number and street.';
  if (!a.city.trim()) errors.city = 'Enter your city.';
  if (!a.state) errors.state = 'Choose your state.';
  if (!a.pincode) errors.pincode = 'Enter your 6-digit pincode.';
  else if (!/^[1-9]\d{5}$/.test(a.pincode)) errors.pincode = "Pincodes are 6 digits and don't start with 0.";

  return errors;
}

export function normalisePhone(phone: string): string {
  return phone.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');
}
