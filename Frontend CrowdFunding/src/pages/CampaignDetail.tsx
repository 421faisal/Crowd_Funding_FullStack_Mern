import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Clock, Users, Heart, Share2,
  Calendar, Target, User, DollarSign, Loader2,
  MessageCircle, Video, X
} from 'lucide-react';
import AnimatedButton from '@/components/AnimatedButton';
import { useAuth } from '@/context/AuthContext';
import { campaignAPI, donationAPI, requestAPI } from '@/services/api';
import { resolveBackendUrl } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

export default function CampaignDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [donationAmount, setDonationAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('easypaisa');
  const [showPaymentInstructions, setShowPaymentInstructions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactType, setContactType] = useState<'meeting' | 'chat'>('meeting');
  const [contactMessage, setContactMessage] = useState('');
  const [isContactSubmitting, setIsContactSubmitting] = useState(false);

  const paymentMethods = [
    { value: 'easypaisa', label: 'Easypaisa', icon: '📱' },
    { value: 'jazzcash', label: 'JazzCash', icon: '💳' },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' },
  ];

  const paymentInstructions = {
    easypaisa: {
      accountName: 'Muhammad Faisal Bilal',
      accountNumber: '03117589025',
      steps: [
        'Open your Easypaisa app or dial *786#',
        'Select "Send Money"',
        'Enter account number: 03117589025',
        'Enter the donation amount',
        'Confirm the transaction',
        'Screenshot the receipt for your records'
      ]
    },
    jazzcash: {
      accountName: 'Muhammad Faisal Bilal',
      accountNumber: '03117589025',
      steps: [
        'Open your JazzCash app or dial *786#',
        'Select "Send Money"',
        'Enter account number: 03117589025',
        'Enter the donation amount',
        'Confirm the transaction',
        'Screenshot the receipt for your records'
      ]
    },
    bank_transfer: {
      accountName: 'Muhammad Faisal Bilal',
      steps: [
        'Contact campaign creator for bank details',
        'Use Campaign ID as reference',
        'Share transaction receipt'
      ]
    }
  };

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  const fetchCampaign = async () => {
    try {
      setLoading(true);
      const res = await campaignAPI.getById(id!);
      setCampaign(res.data);
    } catch (error) {
      console.error('Failed to fetch campaign:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to donate.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    setShowPaymentInstructions(true);
    setIsSubmitting(false);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaign?._id || !contactMessage.trim()) {
      toast({
        title: 'Missing information',
        description: 'Please enter a message for the admin.',
        variant: 'destructive',
      });
      return;
    }

    setIsContactSubmitting(true);
    try {
      if (contactType === 'meeting') {
        await requestAPI.createMeetingRequest(campaign._id, contactMessage);
      } else {
        await requestAPI.createChatRequest(campaign._id, contactMessage);
      }
      toast({
        title: contactType === 'meeting' ? 'Meeting Request Sent!' : 'Chat Request Sent!',
        description: 'An admin will review your request and get back to you soon.',
      });
      setShowContactModal(false);
      setContactMessage('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to send request',
        variant: 'destructive',
      });
    } finally {
      setIsContactSubmitting(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: campaign?.title,
        text: campaign?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Link copied!',
        description: 'Campaign link copied to clipboard.',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-24 pb-16 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background pt-20">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold mb-4">Campaign Not Found</h1>
          <Link to="/campaigns">
            <AnimatedButton variant="cta">
              <ArrowLeft className="h-4 w-4" />
              Back to Campaigns
            </AnimatedButton>
          </Link>
        </div>
      </div>
    );
  }

  const progress = campaign.targetAmount > 0
    ? Math.min((campaign.currentAmount / campaign.targetAmount) * 100, 100)
    : 0;
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(campaign.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );

  const presetAmounts = [500, 1000, 2500, 5000];
  const creatorName = campaign.creator?.organizationName
    || `${campaign.creator?.firstName || ''} ${campaign.creator?.lastName || ''}`.trim()
    || 'Anonymous';

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Link to="/campaigns" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
            Back to Campaigns
          </Link>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative aspect-video rounded-2xl overflow-hidden"
            >
              <img
                src={campaign.images?.[0]
                  ? resolveBackendUrl(campaign.images[0])
                  : 'https://via.placeholder.com/800x600?text=Campaign'}
                alt={campaign.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Campaign';
                }}
              />
              <span className="absolute top-4 left-4 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium capitalize">
                {campaign.category?.replace('_', ' ')}
              </span>
            </motion.div>

            {/* Title & Creator */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
                {campaign.title}
              </h1>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{creatorName}</p>
                  <p className="text-sm text-muted-foreground">Campaign Creator</p>
                </div>
              </div>
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="prose prose-lg max-w-none"
            >
              <h2 className="font-display text-2xl font-bold mb-4">About This Project</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {campaign.description}
              </p>
            </motion.div>
          </div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:sticky lg:top-28 space-y-6 h-fit"
          >
            {/* Funding Progress Card */}
            <div className="p-6 rounded-2xl bg-card border border-border">
              <div className="mb-6">
                <p className="font-display text-3xl font-bold text-primary">
                  {formatCurrency(campaign.currentAmount || 0)}
                </p>
                <p className="text-muted-foreground">
                  raised of {formatCurrency(campaign.targetAmount)} goal
                </p>
              </div>

              {/* Progress bar */}
              <div className="progress-bar mb-6">
                <motion.div
                  className="progress-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-primary mb-1">
                    <Users className="h-4 w-4" />
                    <span className="font-bold">{campaign.donationCount || 0}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Backers</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-primary mb-1">
                    <Clock className="h-4 w-4" />
                    <span className="font-bold">{daysLeft}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Days Left</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-accent mb-1">
                    <Target className="h-4 w-4" />
                    <span className="font-bold">{Math.round(progress)}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Funded</p>
                </div>
              </div>

              {/* Donation Form */}
              <form onSubmit={handleDonate} className="space-y-4">
                {/* Payment Method Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {paymentMethods.map((method) => (
                      <button
                        key={method.value}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(method.value);
                          setShowPaymentInstructions(false);
                        }}
                        className={`p-3 rounded-lg text-sm font-medium transition-all flex flex-col items-center gap-1 ${paymentMethod === method.value
                            ? 'bg-primary text-primary-foreground ring-2 ring-primary'
                            : 'bg-secondary hover:bg-secondary/80'
                          }`}
                      >
                        <span className="text-xl">{method.icon}</span>
                        <span className="text-xs">{method.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preset amounts */}
                <div className="grid grid-cols-4 gap-2">
                  {presetAmounts.map((amount) => (
                    <motion.button
                      key={amount}
                      type="button"
                      onClick={() => setDonationAmount(amount.toString())}
                      className={`py-2 rounded-lg text-sm font-medium transition-colors ${donationAmount === amount.toString()
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary hover:bg-secondary/80'
                        }`}
                      whileTap={{ scale: 0.95 }}
                    >
                      Rs {amount}
                    </motion.button>
                  ))}
                </div>

                {/* Custom amount */}
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <input
                    type="number"
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    placeholder="Enter amount"
                    min="100"
                    className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  />
                </div>

                <AnimatedButton
                  type="submit"
                  variant="cta"
                  size="lg"
                  className="w-full"
                  isLoading={isSubmitting}
                >
                  <Heart className="h-5 w-5" />
                  Get Payment Instructions
                </AnimatedButton>
              </form>

              {/* Payment Instructions Modal */}
              {showPaymentInstructions && (
                <div className="mt-4 p-4 rounded-lg bg-accent/10 border border-accent space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-accent">Payment Instructions</h3>
                    <button
                      onClick={() => setShowPaymentInstructions(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ✕
                    </button>
                  </div>

                  {paymentMethod && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-card border border-border">
                        <p className="text-sm text-muted-foreground">Send payment to:</p>
                        <p className="text-lg font-bold text-accent">
                          {paymentInstructions[paymentMethod as keyof typeof paymentInstructions].accountNumber || 'Contact Admin'}
                        </p>
                        <p className="text-sm font-medium">
                          {paymentInstructions[paymentMethod as keyof typeof paymentInstructions].accountName}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Steps:</p>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                          {paymentInstructions[paymentMethod as keyof typeof paymentInstructions].steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <p className="text-xs text-muted-foreground italic">
                        💡 Tip: After payment, your donation will be verified and added to the campaign total.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Share button */}
              <motion.button
                onClick={handleShare}
                className="w-full mt-4 py-3 rounded-lg border border-border flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <Share2 className="h-5 w-5" />
                Share Campaign
              </motion.button>

              {/* Contact Admin button */}
              {isAuthenticated && (
                <AnimatedButton
                  variant="outline"
                  className="w-full mt-4 justify-start"
                  onClick={() => setShowContactModal(true)}
                >
                  <MessageCircle className="h-5 w-5" />
                  Contact Admin about this campaign
                </AnimatedButton>
              )}
            </div>

            {/* Campaign Info */}
            <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Deadline</p>
                  <p className="font-medium">{new Date(campaign.endDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Target className="h-5 w-5 text-accent" />
                <div>
                  <p className="text-sm text-muted-foreground">Funding Goal</p>
                  <p className="font-medium">{formatCurrency(campaign.targetAmount)}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Contact Admin Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl border border-border p-6 max-w-md w-full"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold">Contact Admin</h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Have questions about this campaign? Request a meeting or chat with an admin.
            </p>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Request Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setContactType('meeting')}
                    className={`py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                      contactType === 'meeting'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary hover:bg-secondary/80'
                    }`}
                  >
                    <Video className="h-4 w-4" />
                    Meeting
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactType('chat')}
                    className={`py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                      contactType === 'chat'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary hover:bg-secondary/80'
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Message</label>
                <textarea
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Explain what you'd like to discuss..."
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
                />
              </div>
              <div className="flex gap-3">
                <AnimatedButton
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowContactModal(false)}
                >
                  Cancel
                </AnimatedButton>
                <AnimatedButton
                  type="submit"
                  variant="cta"
                  className="flex-1"
                  isLoading={isContactSubmitting}
                >
                  Send Request
                </AnimatedButton>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
