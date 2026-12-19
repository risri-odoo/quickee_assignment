// Mock saved addresses (fictional people and places) and the list of states for the form.

export type Address = {
  id: string
  label: string // "Home", "Work"... shown as a small tag
  name: string
  phone: string // 10 digits, no spaces
  pincode: string // 6 digits
  line: string // house, street, area
  city: string
  state: string
}

export const SAVED_ADDRESSES: Address[] = [
  {
    id: 'addr-home',
    label: 'Home',
    name: 'Ananya Rao',
    phone: '9000012345',
    pincode: '560038',
    line: 'Flat 402, Lotus Residency, 14th Cross, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
  },
  {
    id: 'addr-work',
    label: 'Work',
    name: 'Ananya Rao',
    phone: '9000012345',
    pincode: '400013',
    line: '7th Floor, Mill Compound, Senapati Bapat Marg, Lower Parel',
    city: 'Mumbai',
    state: 'Maharashtra',
  },
  {
    id: 'addr-parents',
    label: 'Parents',
    name: 'Suresh Rao',
    phone: '8000054321',
    pincode: '600020',
    line: '12, 3rd Main Road, Gandhi Nagar, Adyar',
    city: 'Chennai',
    state: 'Tamil Nadu',
  },
]

// 28 states and 8 union territories.
export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

/** "90000 12345": easier to read than ten digits in a row. */
export function formatPhone(phone: string): string {
  return phone.length === 10 ? `${phone.slice(0, 5)} ${phone.slice(5)}` : phone
}
