import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  User, Heart, FileText, Calendar,
  MessageCircle, Video, Clock, Plus,
  ChevronRight, DollarSign, Loader2
} from 'lucide-react';
import AnimatedButton from '@/components/AnimatedButton';
import { useAuth } from '@/context/AuthContext';
import { campaignAPI, donationAPI, requestAPI } from '@/services/api';
import { resolveBackendUrl } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

export default function UserDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requestType, setRequestType] = useState<'meeting' | 'chat' | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [contactCampaigns, setContactCampaigns] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [totalDonated, setTotalDonated] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [campaignsRes, donationsRes, approvedRes] = await Promise.all([
        campaignAPI.getUserCampaigns(),
        donationAPI.getUserDonations(),
        campaignAPI.getApproved().catch(() => ({ data: { campaigns: [] } })),
      ]);

      const myCampaigns = campaignsRes.data.campaigns || [];
      const approvedCampaigns = approvedRes.data.campaigns || [];

      const mergedById = new Map<string, any>();
      [...myCampaigns, ...approvedCampaigns].forEach((c) => {
        if (c?._id) mergedById.set(c._id, c);
      });

      setCampaigns(myCampaigns);
      setContactCampaigns(Array.from(mergedById.values()));
      setDonations(donationsRes.data.donations || []);
      setTotalDonated(donationsRes.data.totalDonated || 0);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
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

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCampaign || !requestMessage.trim()) {
      toast({
        title: 'Missing information',
        description: 'Please select a campaign and enter a message.',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (requestType === 'meeting') {
        await requestAPI.createMeetingRequest(selectedCampaign, requestMessage);
      } else {
        await requestAPI.createChatRequest(selectedCampaign, requestMessage);
      }

      toast({
        title: requestType === 'meeting' ? 'Meeting Request Sent!' : 'Chat Request Sent!',
        description: 'An admin will review your request and get back to you soon.',
      });

      setRequestType(null);
      setSelectedCampaign('');
      setRequestMessage('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to send request',
        variant: 'destructive',
      });
    }
  };

  const pendingCampaigns = campaigns.filter(c => c.status === 'pending');

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-24 pb-16 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-display text-4xl font-bold mb-2">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-muted-foreground">
            Manage your campaigns, view donations, and connect with admins.
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
        >
          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(totalDonated)}</p>
            <p className="text-sm text-muted-foreground">Total Donated</p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
              <Heart className="h-6 w-6 text-accent" />
            </div>
            <p className="text-2xl font-bold text-foreground">{donations.length}</p>
            <p className="text-sm text-muted-foreground">Campaigns Backed</p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground">{campaigns.length}</p>
            <p className="text-sm text-muted-foreground">My Campaigns</p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="h-12 w-12 rounded-xl bg-yellow-500/10 flex items-center justify-center mb-4">
              <Clock className="h-6 w-6 text-yellow-500" />
            </div>
            <p className="text-2xl font-bold text-foreground">{pendingCampaigns.length}</p>
            <p className="text-sm text-muted-foreground">Pending Approval</p>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* My Campaigns */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl bg-card border border-border p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold">My Campaigns</h2>
                <Link to="/campaigns/create">
                  <AnimatedButton variant="outline" size="sm">
                    <Plus className="h-4 w-4" />
                    New Campaign
                  </AnimatedButton>
                </Link>
              </div>

              <div className="space-y-4">
                {campaigns.length > 0 ? campaigns.slice(0, 4).map((campaign, index) => (
                  <Link key={campaign._id} to={`/campaigns/${campaign._id}`}>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      <img
                        src={campaign.images?.[0]
                          ? resolveBackendUrl(campaign.images[0])
                          : 'https://via.placeholder.com/150'}
                        alt={campaign.title}
                        className="h-16 w-24 rounded-lg object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/150';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground truncate">{campaign.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${campaign.status === 'approved'
                            ? 'bg-accent/20 text-accent'
                            : 'bg-yellow-500/20 text-yellow-600'
                            }`}>
                            {campaign.status === 'approved' ? 'Approved' : 'Pending'}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {formatCurrency(campaign.currentAmount || 0)} raised
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </motion.div>
                  </Link>
                )) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No campaigns yet</p>
                    <Link to="/campaigns/create" className="text-primary hover:underline">
                      Create your first campaign
                    </Link>
                  </div>
                )}
              </div>
            </motion.section>

            {/* Recent Donations */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl bg-card border border-border p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold">Donation History</h2>
              </div>

              {donations.length > 0 ? (
                <div className="space-y-4">
                  {donations.slice(0, 5).map((donation, index) => (
                    <motion.div
                      key={donation._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="flex items-center justify-between p-4 rounded-xl bg-secondary/50"
                    >
                      <div>
                        <p className="font-medium text-foreground">{donation.campaign?.title || 'Campaign'}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(donation.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-lg font-bold text-accent">
                        {formatCurrency(donation.amount)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No donations yet</p>
                  <Link to="/campaigns" className="text-primary hover:underline">
                    Explore campaigns
                  </Link>
                </div>
              )}
            </motion.section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl bg-card border border-border p-6"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{user?.firstName} {user?.lastName}</h3>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Member since {new Date(user?.createdAt || '').toLocaleDateString()}
                </p>
              </div>
            </motion.div>

            {/* Request Admin Contact */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl bg-card border border-border p-6"
            >
              <h3 className="font-display text-lg font-bold mb-4">Contact Admin</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Have questions about your campaign? Request a meeting or chat with an admin.
              </p>

              {!requestType ? (
                <div className="space-y-3">
                  <AnimatedButton
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setRequestType('meeting')}
                  >
                    <Video className="h-4 w-4" />
                    Request Meeting
                  </AnimatedButton>
                  <AnimatedButton
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setRequestType('chat')}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Request Chat
                  </AnimatedButton>
                </div>
              ) : (
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Select Campaign
                    </label>
                    <select
                      value={selectedCampaign}
                      onChange={(e) => setSelectedCampaign(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-sm"
                    >
                      <option value="">Select a campaign</option>
                      {contactCampaigns.map(c => (
                        <option key={c._id} value={c._id}>{c.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Message
                    </label>
                    <textarea
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      placeholder="Describe what you'd like to discuss..."
                      rows={3}
                      className="w-full px-3 py-2 rounded-lg bg-secondary border border-border text-sm resize-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <AnimatedButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setRequestType(null)}
                    >
                      Cancel
                    </AnimatedButton>
                    <AnimatedButton type="submit" variant="cta" size="sm">
                      Send Request
                    </AnimatedButton>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
