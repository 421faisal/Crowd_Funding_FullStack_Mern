import { motion } from 'framer-motion';
import { Heart, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveBackendUrl } from '@/services/api';

export interface Campaign {
  _id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  endDate: string;
  images?: string[];
  creator: {
    firstName?: string;
    lastName?: string;
    organizationName?: string;
  };
  category: string;
  status: 'pending' | 'approved' | 'rejected';
  donationCount?: number;
}

interface CampaignCardProps {
  campaign: Campaign;
  index?: number;
}

export default function CampaignCard({ campaign, index = 0 }: CampaignCardProps) {
  // Ensure safe access to campaign properties
  const targetAmount = campaign.targetAmount || 0;
  const currentAmount = campaign.currentAmount || 0;
  const progress = targetAmount > 0 ? Math.min((currentAmount / targetAmount) * 100, 100) : 0;

  const daysLeft = campaign.endDate
    ? Math.max(0, Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const creatorName = campaign.creator?.organizationName
    || `${campaign.creator?.firstName || ''} ${campaign.creator?.lastName || ''}`.trim()
    || 'Anonymous';

  const rawImageUrl = campaign.images?.[0] || '';
  const imageUrl = rawImageUrl
    ? resolveBackendUrl(rawImageUrl)
    : 'https://via.placeholder.com/800x600?text=Campaign';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className="group relative overflow-hidden rounded-xl bg-card border border-border shadow-sm card-hover"
    >
      <Link to={`/campaigns/${campaign._id}`}>
        {/* Image container */}
        <div className="relative aspect-video overflow-hidden">
          <motion.img
            src={imageUrl}
            alt={campaign.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Campaign';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          {/* Category badge */}
          <span className="absolute top-3 left-3 px-3 py-1 text-xs font-medium rounded-full bg-primary/90 text-primary-foreground capitalize">
            {campaign.category?.replace('_', ' ') || 'General'}
          </span>

          {/* Status badge for pending campaigns */}
          {campaign.status === 'pending' && (
            <span className="absolute top-3 right-3 px-3 py-1 text-xs font-medium rounded-full bg-yellow-500/90 text-white">
              Pending Approval
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="font-display text-lg font-bold text-card-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {campaign.title}
          </h3>

          <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
            {campaign.description}
          </p>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="progress-bar">
              <motion.div
                className="progress-bar-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: 0.2 }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-primary">
                {formatCurrency(currentAmount)}
              </p>
              <p className="text-xs text-muted-foreground">
                of {formatCurrency(targetAmount)} goal
              </p>
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{campaign.donationCount || 0}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{daysLeft} days</span>
              </div>
            </div>
          </div>

          {/* Creator */}
          <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">by {creatorName}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
