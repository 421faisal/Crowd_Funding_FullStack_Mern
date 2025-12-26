import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useMemo, useState } from 'react';
import { donationAPI } from '@/services/api';

export default function DonationHistory() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<any[]>([]);
  const [totalDonated, setTotalDonated] = useState(0);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const res = await donationAPI.getUserDonations();
        setDonations(res.data?.donations || []);
        setTotalDonated(res.data?.totalDonated || 0);
      } catch (error) {
        console.error('Failed to fetch user donations:', error);
        setDonations([]);
        setTotalDonated(0);
      }
    };

    fetchDonations();
  }, []);

  const userDonations = useMemo(() => {
    if (!user?._id) return [];
    return donations.filter((d) => d?.donor?._id === user._id || d?.donor === user._id);
  }, [donations, user?._id]);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(amount);

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-5 w-5" />Back to Dashboard
        </Link>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl font-bold mb-2">Donation History</h1>
          <p className="text-muted-foreground mb-8">Total donated: <span className="text-accent font-bold">{formatCurrency(totalDonated)}</span></p>
          <div className="space-y-4">
            {userDonations.map((d, i) => (
              <motion.div key={d._id || i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="flex items-center justify-between p-6 rounded-2xl bg-card border border-border">
                <div>
                  <Link to={`/campaigns/${d.campaign?._id || d.campaign}`} className="font-medium text-foreground hover:text-primary">{d.campaign?.title || 'Campaign'}</Link>
                  <p className="text-sm text-muted-foreground">{new Date(d.createdAt || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <span className="text-xl font-bold text-accent">{formatCurrency(d.amount || 0)}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
