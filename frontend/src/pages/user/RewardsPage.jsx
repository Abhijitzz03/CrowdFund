import { useState, useEffect } from 'react';
import { Gift, Star, Copy, CheckCircle, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatCurrency, formatDate, TIER_CONFIG } from '../../utils/helpers';

export default function RewardsPage() {
  const { user } = useAuth();
  const [rewards, setRewards] = useState([]);
  const [donations, setDonations] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/rewards/my').then(r => setRewards(r.data.rewards || [])).catch(() => {}),
      api.get('/rewards/tiers').then(r => setTiers(r.data.tiers || [])).catch(() => {}),
      api.get('/donations/my').then(r => setDonations(r.data.donations || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    toast.success('Code copied!');
    setTimeout(() => setCopied(''), 2000);
  };

  // const tier = user?.rewardTier || 'bronze';
   const totalDonated = donations.reduce(
  (sum, donation) => sum + donation.amount,
  0
  );

  const points = Math.floor(totalDonated / 10);
  const tier =
  totalDonated >= 5000
    ? 'platinum'
    : totalDonated >= 2000
    ? 'gold'
    : totalDonated >= 500
    ? 'silver'
    : 'bronze';
  const tierCfg = TIER_CONFIG[tier];
  // const totalDonated = user?.totalDonated || 0;
 
  // const points = user?.rewardPoints || 0;
 

  return (
    <div className="min-h-screen bg-[#080808]">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-2">Your Rewards</p>
            <h1 className="font-display text-4xl font-bold text-white">Rewards & Gift Cards</h1>
          </div>

          {/* Tier status card */}
          <div className="card p-8 mb-8 relative overflow-hidden border-zinc-800">
            <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full opacity-10" style={{ background: tierCfg?.color }} />
            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div>
                <p className="text-zinc-500 text-sm mb-2">Current Tier</p>
                <div className="flex items-center gap-3">
                  <span className="text-5xl">{tierCfg?.icon}</span>
                  <div>
                    <p className="font-display text-3xl font-black capitalize" style={{ color: tierCfg?.color }}>{tier}</p>
                    <p className="text-zinc-500 text-sm">Backer Status</p>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <p className="text-zinc-500 text-sm mb-1">Total Donated</p>
                <p className="font-display text-3xl font-bold text-white">{formatCurrency(totalDonated)}</p>
              </div>
              <div className="text-center">
                <p className="text-zinc-500 text-sm mb-1">Reward Points</p>
                <p className="font-display text-3xl font-bold text-brand-400">{points.toLocaleString()}</p>
                <p className="text-zinc-600 text-xs">1 point per ₹10 donated</p>
              </div>
            </div>
          </div>

          {/* Tier progression */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {Object.entries(TIER_CONFIG).map(([t, cfg]) => {
              const isActive = t === tier;
              const isAchieved = ['bronze','silver','gold','platinum'].indexOf(t) <=
                ['bronze','silver','gold','platinum'].indexOf(tier);
              return (
                <div key={t} className={`card p-4 border transition-all ${isActive ? 'border-brand-500/50 glow-orange' : isAchieved ? 'border-zinc-700' : 'border-zinc-900 opacity-50'}`}>
                  <span className="text-2xl mb-2 block">{cfg.icon}</span>
                  <p className="font-semibold capitalize mb-0.5" style={{ color: isAchieved ? cfg.color : '#52525b' }}>{t}</p>
                  <p className="text-xs text-zinc-600">
                    {t === 'bronze' ? 'From ₹1' : `₹${cfg.min >= 1000 ? cfg.min/1000 + 'k' : cfg.min}+`}
                  </p>
                  {isActive && <div className="mt-2 text-xs text-brand-400 font-medium">Current</div>}
                  {isAchieved && !isActive && <div className="mt-2 text-xs text-green-500">✓ Achieved</div>}
                </div>
              );
            })}
          </div>

          {/* Gift Cards */}
          <div className="mb-10">
            <h2 className="font-display text-2xl font-bold text-white mb-6">
              Your Gift Cards
              <span className="ml-3 badge bg-brand-500/10 text-brand-400 text-sm">{rewards.length}</span>
            </h2>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1,2].map(i => <div key={i} className="h-36 bg-zinc-900 rounded-2xl animate-pulse" />)}
              </div>
            ) : rewards.length === 0 ? (
              <div className="card p-12 text-center border-dashed border-zinc-800">
                <Gift size={40} className="text-zinc-700 mx-auto mb-4" />
                <h3 className="font-display text-xl text-white mb-2">No Rewards Yet</h3>
                <p className="text-zinc-500 text-sm mb-6">Make your first donation to earn gift cards and exclusive rewards!</p>
                <a href="/campaigns" className="btn-primary inline-block">Explore Campaigns</a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rewards.map((gift, i) => {
                  const giftTier = gift.type === 'experience' ? 'platinum' : gift.value >= 750 ? 'gold' : gift.value >= 300 ? 'silver' : 'bronze';
                  const giftTierCfg = TIER_CONFIG[giftTier];
                  return (
                    <div key={i} className={`relative overflow-hidden rounded-2xl p-6 border ${gift.isUsed ? 'opacity-50 border-zinc-800' : 'border-zinc-700'}`}
                      style={{ background: `linear-gradient(135deg, rgba(${giftTierCfg?.color === '#cd7f32' ? '205,127,50' : giftTierCfg?.color === '#c0c0c0' ? '192,192,192' : giftTierCfg?.color === '#ffd700' ? '255,215,0' : '229,228,226'},0.08) 0%, rgba(24,24,27,0.95) 100%)` }}>
                      <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10" style={{ background: giftTierCfg?.color }} />
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <span className="text-2xl">{giftTierCfg?.icon}</span>
                          <p className="text-xs mt-1 font-semibold uppercase tracking-wide" style={{ color: giftTierCfg?.color }}>{giftTier} Reward</p>
                        </div>
                        <p className="font-display text-2xl font-bold text-white">₹{gift.value}</p>
                      </div>
                      <div className="bg-black/30 rounded-xl px-4 py-3 flex items-center justify-between mb-3">
                        <code className="font-mono text-sm text-white tracking-widest">{gift.code}</code>
                        <button onClick={() => copyCode(gift.code)} className="text-zinc-500 hover:text-brand-400 transition-colors ml-2">
                          {copied === gift.code ? <CheckCircle size={16} className="text-green-400" /> : <Copy size={16} />}
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs text-zinc-600">
                        <span>Issued {formatDate(gift.issuedAt)}</span>
                        {gift.isUsed ? <span className="text-zinc-600">Used</span> : <span className="text-green-500">Active</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* How to redeem */}
          <div className="card p-6 border-zinc-800">
            <h3 className="font-display text-lg font-bold text-white mb-4">How to Redeem</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { step: '1', title: 'Copy your code', desc: 'Click the copy icon next to your gift card code above.' },
                { step: '2', title: 'Visit the store', desc: 'Go to Amazon, Flipkart, or the platform mentioned in your reward.' },
                { step: '3', title: 'Apply at checkout', desc: 'Paste the code in the gift card or promo code field during checkout.' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex gap-3">
                  <div className="w-8 h-8 bg-brand-500/10 rounded-full flex items-center justify-center text-brand-400 font-bold text-sm shrink-0">{step}</div>
                  <div>
                    <p className="text-white font-medium text-sm mb-1">{title}</p>
                    <p className="text-zinc-600 text-xs leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
