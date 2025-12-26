// Dummy campaign data for development
import { Campaign } from '@/components/CampaignCard';

export const DUMMY_CAMPAIGNS: Campaign[] = [
  {
    id: '1',
    title: 'EcoCharge: Solar-Powered Portable Charger',
    description: 'A revolutionary portable charger that harnesses solar energy to keep your devices powered anywhere. Perfect for outdoor adventures and emergency preparedness.',
    goal: 50000,
    raised: 42500,
    deadline: '2025-02-15',
    image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800',
    creator: 'GreenTech Labs',
    category: 'Technology',
    backers: 847,
    status: 'approved',
  },
  {
    id: '2',
    title: 'The Midnight Garden: An Illustrated Novel',
    description: 'A beautifully illustrated fantasy novel exploring themes of loss, healing, and the magic found in unexpected places. Full-color illustrations throughout.',
    goal: 25000,
    raised: 31200,
    deadline: '2025-01-30',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800',
    creator: 'Luna Press',
    category: 'Publishing',
    backers: 623,
    status: 'approved',
  },
  {
    id: '3',
    title: 'Urban Harvest: Community Garden Initiative',
    description: 'Transforming abandoned urban lots into thriving community gardens. Providing fresh produce, education, and green spaces for underserved neighborhoods.',
    goal: 75000,
    raised: 48000,
    deadline: '2025-03-01',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800',
    creator: 'City Growers',
    category: 'Community',
    backers: 1205,
    status: 'approved',
  },
  {
    id: '4',
    title: 'MindWave: Meditation App for Anxiety',
    description: 'An AI-powered meditation app that adapts to your stress levels in real-time, offering personalized breathing exercises and calming soundscapes.',
    goal: 40000,
    raised: 18500,
    deadline: '2025-02-28',
    image: 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=800',
    creator: 'Calm Studios',
    category: 'Health',
    backers: 412,
    status: 'approved',
  },
  {
    id: '5',
    title: 'Retro Revival: Classic Arcade Cabinet',
    description: 'A handcrafted arcade cabinet featuring 1000+ classic games. Authentic CRT display, custom artwork, and tournament-grade controls.',
    goal: 15000,
    raised: 12800,
    deadline: '2025-01-25',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800',
    creator: 'Pixel Perfect Games',
    category: 'Gaming',
    backers: 289,
    status: 'approved',
  },
  {
    id: '6',
    title: 'Clean Water Initiative: Rural Wells Project',
    description: 'Building sustainable water wells in drought-affected regions. Each well provides clean water for up to 500 people for decades.',
    goal: 100000,
    raised: 78500,
    deadline: '2025-04-15',
    image: 'https://images.unsplash.com/photo-1541544181051-e46607bc22a4?w=800',
    creator: 'Water For All',
    category: 'Charity',
    backers: 2340,
    status: 'approved',
  },
];

export const PENDING_CAMPAIGNS: Campaign[] = [
  {
    id: '7',
    title: 'Smart Pet Feeder with Health Monitoring',
    description: 'An intelligent pet feeding system that monitors your pet\'s eating habits, weight, and activity levels. Connects to your smartphone for real-time updates.',
    goal: 35000,
    raised: 0,
    deadline: '2025-05-01',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
    creator: 'PetTech Solutions',
    category: 'Pets',
    backers: 0,
    status: 'pending',
  },
  {
    id: '8',
    title: 'Artisan Coffee Subscription Box',
    description: 'Monthly curated coffee from small-batch roasters around the world. Includes origin story, brewing tips, and exclusive merchandise.',
    goal: 20000,
    raised: 0,
    deadline: '2025-04-20',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800',
    creator: 'Bean Journey',
    category: 'Food',
    backers: 0,
    status: 'pending',
  },
];

// Dummy donations data
export interface Donation {
  id: string;
  campaignId: string;
  campaignTitle: string;
  amount: number;
  date: string;
  userId: string;
}

export const DUMMY_DONATIONS: Donation[] = [
  {
    id: 'd1',
    campaignId: '1',
    campaignTitle: 'EcoCharge: Solar-Powered Portable Charger',
    amount: 150,
    date: '2024-12-20',
    userId: '2',
  },
  {
    id: 'd2',
    campaignId: '3',
    campaignTitle: 'Urban Harvest: Community Garden Initiative',
    amount: 50,
    date: '2024-12-18',
    userId: '2',
  },
  {
    id: 'd3',
    campaignId: '6',
    campaignTitle: 'Clean Water Initiative: Rural Wells Project',
    amount: 200,
    date: '2024-12-15',
    userId: '2',
  },
];

// Dummy users data (for admin panel)
export interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  totalDonated: number;
}

export const DUMMY_USERS: UserData[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@crowdfund.com',
    role: 'admin',
    createdAt: '2024-01-01',
    totalDonated: 0,
  },
  {
    id: '2',
    name: 'John Doe',
    email: 'user@crowdfund.com',
    role: 'user',
    createdAt: '2024-01-15',
    totalDonated: 400,
  },
  {
    id: '3',
    name: 'Sarah Smith',
    email: 'sarah@example.com',
    role: 'user',
    createdAt: '2024-02-01',
    totalDonated: 750,
  },
  {
    id: '4',
    name: 'Mike Johnson',
    email: 'mike@example.com',
    role: 'user',
    createdAt: '2024-02-15',
    totalDonated: 125,
  },
];

// Dummy requests data
export interface Request {
  id: string;
  type: 'meeting' | 'chat';
  campaignId: string;
  campaignTitle: string;
  userId: string;
  userName: string;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export const DUMMY_REQUESTS: Request[] = [
  {
    id: 'r1',
    type: 'meeting',
    campaignId: '7',
    campaignTitle: 'Smart Pet Feeder with Health Monitoring',
    userId: '3',
    userName: 'Sarah Smith',
    message: 'I would like to schedule a meeting to discuss my campaign and get feedback on the marketing strategy.',
    status: 'pending',
    createdAt: '2024-12-22',
  },
  {
    id: 'r2',
    type: 'chat',
    campaignId: '8',
    campaignTitle: 'Artisan Coffee Subscription Box',
    userId: '4',
    userName: 'Mike Johnson',
    message: 'Quick questions about the approval process and required documentation.',
    status: 'pending',
    createdAt: '2024-12-21',
  },
];
