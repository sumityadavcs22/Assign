/**
 * Seed script: writes initial offerings and claims to data files.
 * Run: node src/store/seed.js
 */

import { saveOfferings, saveClaims } from './schema.js';

const DEFAULT_FOUNDER = 'default';

const offerings = [
  {
    id: '1',
    title: '$100,000 in AWS Credits',
    company: 'Amazon Web Services',
    logo: '☁️',
    category: 'Cloud Services',
    description: 'Get up to $100,000 in AWS credits for compute, storage, databases, and more. Perfect for scaling your startup infrastructure.',
    value: '$100,000',
    discount: '100% credits',
    isLocked: false,
    features: ['24/7 Technical Support', 'Access to all AWS services', 'Free training resources', 'Startup migration assistance'],
    claimInstructions: 'Apply through the AWS Activate program with your startup details.',
    validUntil: '2026-12-31',
  },
  {
    id: '2',
    title: 'GitHub Enterprise - 1 Year Free',
    company: 'GitHub',
    logo: '🐙',
    category: 'Developer Tools',
    description: 'Complete GitHub Enterprise suite with advanced security, compliance, and deployment capabilities for your development team.',
    value: '$2,100',
    discount: '100% off',
    isLocked: false,
    features: ['Unlimited private repositories', 'Advanced security features', 'GitHub Actions included', 'Priority support'],
    claimInstructions: 'Sign up for GitHub for Startups program.',
    validUntil: '2026-12-31',
  },
  {
    id: '3',
    title: 'Figma Professional - 50% Off',
    company: 'Figma',
    logo: '🎨',
    category: 'Design',
    description: 'Professional design tools for your entire team. Collaborate in real-time with unlimited files and version history.',
    value: '$720',
    discount: '50% off',
    isLocked: false,
    features: ['Unlimited files and projects', 'Advanced prototyping', 'Design system management', 'Team libraries'],
    claimInstructions: 'Contact Figma sales team with startup verification.',
    validUntil: '2026-06-30',
  },
  {
    id: '4',
    title: 'Stripe Atlas Package',
    company: 'Stripe',
    logo: '💳',
    category: 'Finance',
    description: 'Incorporate your company, open a bank account, and start accepting payments globally.',
    value: '$500',
    discount: 'Package deal',
    isLocked: true,
    lockReason: 'Available for pre-seed and seed stage startups only',
    features: ['Company incorporation', 'Tax advisory session', 'Banking setup assistance', 'Stripe payment processing'],
    claimInstructions: 'Verify startup stage and apply through Stripe Atlas.',
    validUntil: '2026-12-31',
  },
  {
    id: '5',
    title: 'HubSpot CRM Suite - $25k Credits',
    company: 'HubSpot',
    logo: '🚀',
    category: 'Marketing',
    description: 'Complete CRM, marketing automation, and sales tools to help you grow your startup faster.',
    value: '$25,000',
    discount: '100% credits',
    isLocked: true,
    lockReason: 'Must be less than 2 years old and raised less than $2M',
    features: ['Marketing Hub Professional', 'Sales Hub Professional', 'Service Hub Professional', 'Dedicated onboarding'],
    claimInstructions: 'Apply through HubSpot for Startups program.',
    validUntil: '2026-12-31',
  },
  {
    id: '6',
    title: 'Notion Plus - Free for 6 Months',
    company: 'Notion',
    logo: '📝',
    category: 'Communication',
    description: 'All-in-one workspace for docs, wikis, projects, and collaboration.',
    value: '$480',
    discount: '100% off',
    isLocked: false,
    features: ['Unlimited blocks', 'Unlimited file uploads', 'Advanced permissions', 'Priority support'],
    claimInstructions: 'Sign up with startup email domain.',
    validUntil: '2026-12-31',
  },
  {
    id: '7',
    title: 'Google Cloud - $200k Credits',
    company: 'Google Cloud',
    logo: '☁️',
    category: 'Cloud Services',
    description: 'Build, deploy, and scale applications on Google Cloud Platform with generous credits.',
    value: '$200,000',
    discount: '100% credits',
    isLocked: false,
    features: ['All GCP services included', 'BigQuery analytics', 'Firebase integration', 'Technical account manager'],
    claimInstructions: 'Apply through Google for Startups Cloud Program.',
    validUntil: '2026-12-31',
  },
  {
    id: '8',
    title: 'Segment Business Plan - Free',
    company: 'Segment',
    logo: '📊',
    category: 'Analytics',
    description: 'Customer data platform to collect, clean, and control your customer data.',
    value: '$120,000',
    discount: '100% off',
    isLocked: true,
    lockReason: 'For venture-backed startups with Series A funding',
    features: ['Unlimited data sources', 'Premium destinations', 'Advanced privacy controls', 'Dedicated support'],
    claimInstructions: 'Verify funding status and apply.',
    validUntil: '2026-12-31',
  },
];

// Pre-seed claims for default founder so dashboard matches frontend (deal 2 approved, deal 6 pending).
const claims = [
  { id: 'c1', offeringId: '2', founderId: DEFAULT_FOUNDER, status: 'approved', createdAt: new Date().toISOString() },
  { id: 'c2', offeringId: '6', founderId: DEFAULT_FOUNDER, status: 'pending', createdAt: new Date().toISOString() },
];

saveOfferings(offerings);
saveClaims(claims);
console.log('Seeded %d offerings and %d claims.', offerings.length, claims.length);
