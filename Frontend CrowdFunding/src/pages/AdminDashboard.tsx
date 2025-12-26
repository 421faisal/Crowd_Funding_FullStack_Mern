import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, FileText, DollarSign, CheckCircle,
  XCircle, Eye, MessageCircle, Video, Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AnimatedButton from '@/components/AnimatedButton';
import { adminAPI, campaignAPI, requestAPI } from '@/services/api';
import { resolveBackendUrl } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

export default function AdminDashboard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCampaigns: 0,
    totalRaised: 0,
    pendingRequests: 0,
  });
  const [pendingCampaigns, setPendingCampaigns] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dashStats, campaigns, reqs] = await Promise.all([
        adminAPI.getDashboardStats().catch(() => ({ data: {} })),
        adminAPI.getPendingCampaigns().catch(() => ({ data: { campaigns: [] } })),
        requestAPI.getAllRequests().catch(() => ({ data: { requests: [] } })),
      ]);

      setStats({
        totalUsers: dashStats.data?.totalUsers || 0,
        totalCampaigns: dashStats.data?.totalCampaigns || 0,
        totalRaised: dashStats.data?.totalRaised || 0,
        pendingRequests: reqs.data.requests?.filter((r: any) => r.status === 'pending').length || 0,
      });

      setPendingCampaigns(campaigns.data.campaigns || []);
      setRequests(reqs.data.requests?.filter((r: any) => r.status === 'pending') || []);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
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

  const handleCampaignAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        await campaignAPI.approve(id);
        toast({ title: 'Campaign Approved!', description: 'The campaign is now live.' });
      } else {
        await campaignAPI.reject(id);
        toast({ title: 'Campaign Rejected', description: 'The creator has been notified.' });
      }

      // Refresh data
      setPendingCampaigns(prev => prev.filter(c => c._id !== id));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to process campaign',
        variant: 'destructive',
      });
    }
  };

  const handleRequestAction = async (id: string, action: 'approved' | 'rejected') => {
    try {
      await requestAPI.handleRequest(id, action);
      toast({ title: `Request ${action}!` });
      setRequests(prev => prev.filter(r => r._id !== id));
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to process request',
        variant: 'destructive',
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

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4">
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-display text-4xl font-bold mb-8"
        >
          Admin Dashboard
        </motion.h1>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { icon: FileText, label: 'Pending Campaigns', value: pendingCampaigns.length, color: 'text-yellow-500' },
            { icon: DollarSign, label: 'Total Raised', value: formatCurrency(stats.totalRaised), color: 'text-accent' },
            { icon: Users, label: 'Total Users', value: stats.totalUsers, color: 'text-primary' },
            { icon: MessageCircle, label: 'Pending Requests', value: stats.pendingRequests, color: 'text-primary' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-card border border-border"
            >
              <stat.icon className={`h-8 w-8 ${stat.color} mb-3`} />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Pending Campaigns */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl bg-card border border-border p-6"
          >
            <h2 className="font-display text-xl font-bold mb-6">Pending Approvals</h2>
            {pendingCampaigns.length > 0 ? (
              pendingCampaigns.map((c) => (
                <div key={c._id} className="p-4 rounded-xl bg-secondary/50 mb-4">
                  <div className="flex gap-4 mb-3">
                    <img
                      src={c.images?.[0]
                        ? resolveBackendUrl(c.images[0])
                        : 'https://via.placeholder.com/150'}
                      alt={c.title}
                      className="h-16 w-24 rounded-lg object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/150';
                      }}
                    />
                    <div className="flex-1">
                      <h3 className="font-medium">{c.title}</h3>
                      <p className="text-sm text-muted-foreground capitalize">
                        {c.category?.replace('_', ' ')} • {formatCurrency(c.targetAmount)} goal
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        by {c.creator?.firstName} {c.creator?.lastName}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{c.description}</p>
                  <div className="flex gap-2">
                    <Link to={`/campaigns/${c._id}`}>
                      <AnimatedButton variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                        View
                      </AnimatedButton>
                    </Link>
                    <AnimatedButton
                      variant="cta"
                      size="sm"
                      onClick={() => handleCampaignAction(c._id, 'approve')}
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve
                    </AnimatedButton>
                    <AnimatedButton
                      variant="outline"
                      size="sm"
                      onClick={() => handleCampaignAction(c._id, 'reject')}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </AnimatedButton>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">No pending campaigns</p>
            )}
          </motion.section>

          {/* User Requests */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl bg-card border border-border p-6"
          >
            <h2 className="font-display text-xl font-bold mb-6">User Requests</h2>
            {requests.length > 0 ? (
              requests.map((r) => (
                <div key={r._id} className="p-4 rounded-xl bg-secondary/50 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    {r.type === 'meeting' ? (
                      <Video className="h-4 w-4 text-primary" />
                    ) : (
                      <MessageCircle className="h-4 w-4 text-primary" />
                    )}
                    <span className="font-medium">
                      {r.userId?.firstName} {r.userId?.lastName}
                    </span>
                    <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full capitalize">
                      {r.type}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Campaign: {r.campaignId?.title || 'N/A'}
                  </p>
                  <p className="text-sm text-muted-foreground mb-3">{r.message}</p>
                  <div className="flex gap-2">
                    <AnimatedButton
                      variant="cta"
                      size="sm"
                      onClick={() => handleRequestAction(r._id, 'approved')}
                    >
                      Accept
                    </AnimatedButton>
                    <AnimatedButton
                      variant="outline"
                      size="sm"
                      onClick={() => handleRequestAction(r._id, 'rejected')}
                    >
                      Decline
                    </AnimatedButton>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">No pending requests</p>
            )}
          </motion.section>
        </div>
      </div>
    </div>
  );
}
