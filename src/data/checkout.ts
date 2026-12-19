import type { Address } from '../types';

// Mock data for the checkout screen. Nothing here is real.

export const SEED_ADDRESSES: Address[] = [
  {
    id: 'addr-home',
    name: 'Aarav Mehta',
    phone: '9876543210',
    line1: 'Flat 302, Sea Breeze Apartments, Carter Road',
    line2: 'Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    type: 'Home',
  },
  {
    id: 'addr-work',
    name: 'Aarav Mehta',
    phone: '9876543210',
    line1: '4th Floor, 12 Residency Road',
    line2: 'Shanthala Nagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560025',
    type: 'Work',
  },
];

export const SAVED_CARDS = [
  { id: 'card-visa', brand: 'visa' as const, last4: '4242', expiry: '08/29', name: 'AARAV MEHTA' },
  { id: 'card-rupay', brand: 'rupay' as const, last4: '1092', expiry: '03/28', name: 'AARAV MEHTA' },
];

export const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay' },
  { id: 'phonepe', name: 'PhonePe' },
  { id: 'paytm', name: 'Paytm' },
] as const;

export const POPULAR_BANKS = [
  { code: 'SBI', name: 'State Bank of India' },
  { code: 'HDFC', name: 'HDFC Bank' },
  { code: 'ICICI', name: 'ICICI Bank' },
  { code: 'AXIS', name: 'Axis Bank' },
  { code: 'KOTAK', name: 'Kotak Mahindra Bank' },
];

export const ALL_BANKS = [
  ...POPULAR_BANKS,
  { code: 'AU', name: 'AU Small Finance Bank' },
  { code: 'BOB', name: 'Bank of Baroda' },
  { code: 'BOI', name: 'Bank of India' },
  { code: 'BOM', name: 'Bank of Maharashtra' },
  { code: 'CANARA', name: 'Canara Bank' },
  { code: 'CBI', name: 'Central Bank of India' },
  { code: 'FED', name: 'Federal Bank' },
  { code: 'IDBI', name: 'IDBI Bank' },
  { code: 'IDFC', name: 'IDFC FIRST Bank' },
  { code: 'INDIAN', name: 'Indian Bank' },
  { code: 'INDUS', name: 'IndusInd Bank' },
  { code: 'IOB', name: 'Indian Overseas Bank' },
  { code: 'KVB', name: 'Karur Vysya Bank' },
  { code: 'PNB', name: 'Punjab National Bank' },
  { code: 'RBL', name: 'RBL Bank' },
  { code: 'SIB', name: 'South Indian Bank' },
  { code: 'UCO', name: 'UCO Bank' },
  { code: 'UNION', name: 'Union Bank of India' },
  { code: 'YES', name: 'Yes Bank' },
].sort((a, b) => a.name.localeCompare(b.name));

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

export const DELIVERY_WINDOWS = ['9 am – 12 pm', '12 pm – 4 pm', '4 pm – 8 pm'];
