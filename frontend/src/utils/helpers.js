export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date));

export const getDaysLeft = (endDate) => {
  const diff = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
};

export const getPercent = (raised, goal) =>
  Math.min(100, Math.floor((raised / goal) * 100));

export const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'technology', label: 'Technology', emoji: '💻' },
  { value: 'arts', label: 'Arts & Culture', emoji: '🎨' },
  { value: 'community', label: 'Community', emoji: '🤝' },
  { value: 'education', label: 'Education', emoji: '📚' },
  { value: 'health', label: 'Health', emoji: '❤️‍🩹' },
  { value: 'environment', label: 'Environment', emoji: '🌿' },
  { value: 'sports', label: 'Sports', emoji: '⚽' },
  { value: 'food', label: 'Food', emoji: '🍜' },
  { value: 'other', label: 'Other', emoji: '✨' },
];

export const TIER_CONFIG = {
  bronze: { color: '#cd7f32', bg: 'tier-bronze', label: 'Bronze', min: 1, icon: '🥉' },
  silver: { color: '#c0c0c0', bg: 'tier-silver', label: 'Silver', min: 500, icon: '🥈' },
  gold: { color: '#ffd700', bg: 'tier-gold', label: 'Gold', min: 2000, icon: '🥇' },
  platinum: { color: '#e5e4e2', bg: 'tier-platinum', label: 'Platinum', min: 5000, icon: '💎' },
};

export const STATUS_CONFIG = {
  pending: { color: 'text-yellow-400', bg: 'bg-yellow-400/10 text-yellow-400', label: 'Pending Review' },
  approved: { color: 'text-green-400', bg: 'bg-green-400/10 text-green-400', label: 'Approved' },
  rejected: { color: 'text-red-400', bg: 'bg-red-400/10 text-red-400', label: 'Rejected' },
  completed: { color: 'text-blue-400', bg: 'bg-blue-400/10 text-blue-400', label: 'Completed' },
  paused: { color: 'text-gray-400', bg: 'bg-gray-400/10 text-gray-400', label: 'Paused' },
};

export const DEMO_CAMPAIGNS = [
  {
    _id: 'demo1', title: 'EcoBot: Solar-Powered Cleaning Robot', category: 'technology',
    shortDescription: 'An autonomous robot that cleans up ocean plastic using solar power.',
    goalAmount: 500000, raisedAmount: 312000, backers: 847, endDate: new Date(Date.now() + 15 * 86400000),
    coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80',
    creator: { name: 'Priya Sharma' }, status: 'approved', featured: true,
    rewardTiers: [
      { name: 'Supporter', minAmount: 500, description: 'Early backer badge + thank you note' },
      { name: 'Champion', minAmount: 2000, description: 'Name on robot + digital wallpaper pack' },
      { name: 'Hero', minAmount: 5000, description: 'Exclusive merch kit + video call with team' }
    ]
  },
  {
    _id: 'demo2', title: 'Chai Chronicles: A Documentary Series', category: 'arts',
    shortDescription: 'Exploring the culture of chai across 12 Indian cities.',
    goalAmount: 200000, raisedAmount: 178000, backers: 523, endDate: new Date(Date.now() + 8 * 86400000),
    coverImage: 'https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=800&q=80',
    creator: { name: 'Arjun Mehta' }, status: 'approved', featured: true,
    rewardTiers: [
      { name: 'Viewer', minAmount: 500, description: 'Digital copy of documentary' },
      { name: 'Fan', minAmount: 2000, description: 'Signed poster + credits mention' }
    ]
  },
  {
    _id: 'demo3', title: 'Free Coding School for Rural Kids', category: 'education',
    shortDescription: 'Bringing coding education to 1000 rural students across Bihar and UP.',
    goalAmount: 300000, raisedAmount: 89000, backers: 234, endDate: new Date(Date.now() + 25 * 86400000),
    coverImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80',
    creator: { name: 'Meera Nair' }, status: 'approved', featured: false,
    rewardTiers: [
      { name: 'Mentor', minAmount: 500, description: 'Impact report + thank you' },
      { name: 'Sponsor', minAmount: 5000, description: 'Name on school board + visit' }
    ]
  },
];
