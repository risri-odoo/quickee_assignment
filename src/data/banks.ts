// Banks for the net banking option. Names only: this is a mock, nothing is contacted.

export type Bank = { id: string; name: string; short: string }

export const BANKS: Bank[] = [
  { id: 'sbi', name: 'State Bank of India', short: 'SBI' },
  { id: 'hdfc', name: 'HDFC Bank', short: 'HDFC' },
  { id: 'icici', name: 'ICICI Bank', short: 'ICICI' },
  { id: 'axis', name: 'Axis Bank', short: 'Axis' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', short: 'Kotak' },
  { id: 'pnb', name: 'Punjab National Bank', short: 'PNB' },
  { id: 'bob', name: 'Bank of Baroda', short: 'BoB' },
  { id: 'canara', name: 'Canara Bank', short: 'Canara' },
  { id: 'union', name: 'Union Bank of India', short: 'Union' },
  { id: 'boi', name: 'Bank of India', short: 'BOI' },
  { id: 'indian', name: 'Indian Bank', short: 'Indian' },
  { id: 'central', name: 'Central Bank of India', short: 'Central' },
  { id: 'iob', name: 'Indian Overseas Bank', short: 'IOB' },
  { id: 'uco', name: 'UCO Bank', short: 'UCO' },
  { id: 'indusind', name: 'IndusInd Bank', short: 'IndusInd' },
  { id: 'yes', name: 'Yes Bank', short: 'Yes' },
  { id: 'idfc', name: 'IDFC FIRST Bank', short: 'IDFC' },
  { id: 'federal', name: 'Federal Bank', short: 'Federal' },
  { id: 'au', name: 'AU Small Finance Bank', short: 'AU' },
  { id: 'rbl', name: 'RBL Bank', short: 'RBL' },
  { id: 'karnataka', name: 'Karnataka Bank', short: 'KBL' },
  { id: 'southindian', name: 'South Indian Bank', short: 'SIB' },
]

// Shown as quick picks above the searchable list.
export const POPULAR_BANK_IDS = ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'pnb']

export function getBankById(id: string): Bank | undefined {
  return BANKS.find((b) => b.id === id)
}
