export interface Deal {
  id: string;
  title: string;
  company: string;
  logo: string;
  category: string;
  description: string;
  value: string;
  discount: string;
  isLocked: boolean;
  lockReason?: string;
  features: string[];
  claimInstructions: string;
  validUntil: string;
  claimed: boolean;
  claimStatus?: 'pending' | 'approved' | 'rejected';
}

export const CATEGORIES = [
  'All',
  'Cloud Services',
  'Developer Tools',
  'Marketing',
  'Design',
  'Analytics',
  'Communication',
  'Finance',
];
