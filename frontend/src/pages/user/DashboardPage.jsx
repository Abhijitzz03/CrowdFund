import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, TrendingUp, Heart, Gift, FolderOpen, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatCurrency, formatDate, getPercent, STATUS_CONFIG, TIER_CONFIG } from '../../utils/helpers';

export default function DashboardPage() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/campaigns/user/my').then(r => setCampaigns(r.data.campaigns || [])).catch(() => {}),
      api.get('/donations/my').then(r => setDonations(r.data.donations || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const tier = user?.rewardTier || 'bronze';
  const tierCfg = TIER_CONFIG[tier];
  //const totalDonated = user?.totalDonated || 0;
  const totalDonated = donations.reduce(
  (sum, donation) => sum + donation.amount,
  0
  );

  const nextTierMin = tier === 'bronze' ? 500 : tier === 'silver' ? 2000 : tier === 'gold' ? 5000 : null;
  const progress = nextTierMin ? Math.min(100, (totalDonated / nextTierMin) * 100) : 100;

  const stats = [
    { icon: FolderOpen, label: 'Campaigns Created', value: campaigns.length, color: 'text-blue-400' },
    { icon: Heart, label: 'Total Donated', value: formatCurrency(totalDonated), color: 'text-red-400' },
    //{ icon: Gift, label: 'Rewards Earned', value: user?.giftCards?.length || 0, color: 'text-brand-400' },
    {
  icon: Gift,
  label: 'Rewards Earned',
  value: donations.length,
  color: 'text-brand-400'
  },
    //{ icon: TrendingUp, label: 'Reward Points', value: user?.rewardPoints || 0, color: 'text-green-400' },
   {
  icon: TrendingUp,
  label: 'Reward Points',
  value: Math.floor(totalDonated / 10),
  color: 'text-green-400'
  },
  ];

  return (
    <div className="min-h-screen bg-[#080808]">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <p className="text-zinc-500 text-sm mb-1">Welcome back,</p>
              <h1 className="font-display text-3xl font-bold text-white">{user?.name} 👋</h1>
            </div>
            <Link to="/create-campaign">
              <button className="btn-primary flex items-center gap-2">
                <PlusCircle size={16} /> New Campaign
              </button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="card p-5">
                <Icon size={20} className={`${color} mb-3`} />
                <p className="text-2xl font-bold text-white mb-1">{value}</p>
                <p className="text-zinc-600 text-sm">{label}</p>
              </div>
            ))}
          </div>

          {/* Tier card */}
          <div className={`card p-6 mb-8 relative overflow-hidden border-zinc-800`}>
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full opacity-10" style={{ background: tierCfg.color }} />
            <div className="flex items-start justify-between">
              <div>
                <p className="text-zinc-500 text-sm mb-1">Your Reward Tier</p>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-3xl">{tierCfg.icon}</span>
                  <span className="font-display text-2xl font-bold capitalize" style={{ color: tierCfg.color }}>{tier}</span>
                </div>
                {nextTierMin && (
                  <p className="text-xs text-zinc-600">
                    {formatCurrency(nextTierMin - totalDonated)} more to unlock next tier
                  </p>
                )}
                {!nextTierMin && <p className="text-xs text-zinc-400">✨ You're at the highest tier!</p>}
              </div>
              <Link to="/rewards" className="btn-outline text-sm py-2">View Rewards</Link>
            </div>
            {nextTierMin && (
              <div className="mt-4">
                <div className="flex justify-between text-xs text-zinc-600 mb-1.5">
                  <span>{formatCurrency(totalDonated)}</span>
                  <span>{formatCurrency(nextTierMin)}</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full">
                  <div className="progress-bar h-full" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* My Campaigns */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-white">My Campaigns</h2>
                <Link to="/create-campaign" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">
                  <PlusCircle size={14} /> Create
                </Link>
              </div>
              {loading ? (
                <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-24 bg-zinc-900 rounded-xl animate-pulse" />)}</div>
              ) : campaigns.length === 0 ? (
                <div className="card p-8 text-center border-dashed border-zinc-700">
                  <FolderOpen size={28} className="text-zinc-700 mx-auto mb-3" />
                  <p className="text-zinc-500 text-sm mb-4">No campaigns yet</p>
                  <Link to="/create-campaign"><button className="btn-primary text-sm py-2">Start Your First Campaign</button></Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {campaigns.map(c => {
                    const cfg = STATUS_CONFIG[c.status];
                    const icon = c.status === 'approved' ? CheckCircle : c.status === 'rejected' ? XCircle : AlertCircle;
                    const IconComp = icon;
                    return (
                      <div key={c._id} className="card p-4 border-zinc-800 hover:border-zinc-700">
                        <div className="flex items-start gap-3">
                          <img src={c.coverImage || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=100&q=60'}
                            alt="" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Link to={`/campaigns/${c._id}`} className="text-white font-medium text-sm hover:text-brand-400 transition-colors truncate">{c.title}</Link>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`badge text-xs flex items-center gap-1 ${cfg?.bg}`}>
                                <IconComp size={10} /> {cfg?.label}
                              </span>
                              <span className="text-zinc-600 text-xs">{formatCurrency(c.raisedAmount)} raised</span>
                            </div>
                            <div className="mt-2 h-1 bg-zinc-800 rounded-full w-full overflow-hidden">
                              <div className="progress-bar h-full" style={{ width: `${getPercent(c.raisedAmount, c.goalAmount)}%` }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Donation History */}
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-4">Donation History</h2>
              {loading ? (
                <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-20 bg-zinc-900 rounded-xl animate-pulse" />)}</div>
              ) : donations.length === 0 ? (
                <div className="card p-8 text-center border-dashed border-zinc-700">
                  <Heart size={28} className="text-zinc-700 mx-auto mb-3" />
                  <p className="text-zinc-500 text-sm mb-4">No donations yet</p>
                  <Link to="/campaigns"><button className="btn-primary text-sm py-2">Explore Campaigns</button></Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {donations.slice(0, 5).map(d => (
                    <div key={d._id} className="card p-4 border-zinc-800">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-medium truncate">{d.campaign?.title || 'Campaign'}</p>
                          <p className="text-zinc-600 text-xs">{formatDate(d.createdAt)}</p>
                        </div>
                        <div className="text-right ml-3">
                          <p className="text-brand-400 font-bold text-sm">{formatCurrency(d.amount)}</p>
                          {d.rewardTier && (
                            <span className={`badge text-xs ${TIER_CONFIG[d.rewardTier]?.bg || 'tier-bronze'}`}>
                              {TIER_CONFIG[d.rewardTier]?.icon} {d.rewardTier}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
