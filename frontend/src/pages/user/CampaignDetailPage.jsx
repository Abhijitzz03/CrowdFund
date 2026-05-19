import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Users, TrendingUp, Share2, Heart, ChevronRight, CheckCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import DonateModal from '../../components/user/DonateModal';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatCurrency, formatDate, getDaysLeft, getPercent, DEMO_CAMPAIGNS, TIER_CONFIG, STATUS_CONFIG } from '../../utils/helpers';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donateOpen, setDonateOpen] = useState(false);
  const [tab, setTab] = useState('story');

  useEffect(() => {
    const demo = DEMO_CAMPAIGNS.find(c => c._id === id);
    if (demo) { setCampaign(demo); setLoading(false); return; }

    api.get(`/campaigns/${id}`)
      .then(r => setCampaign(r.data.campaign))
      .catch(() => navigate('/campaigns'))
      .finally(() => setLoading(false));

    api.get(`/donations/campaign/${id}`)
      .then(r => setDonations(r.data.donations || []))
      .catch(() => {});
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!campaign) return null;

  const pct = getPercent(campaign.raisedAmount, campaign.goalAmount);
  const days = getDaysLeft(campaign.endDate);
  const statusCfg = STATUS_CONFIG[campaign.status] || STATUS_CONFIG.pending;

  return (
    <div className="min-h-screen bg-[#080808]">
      <Navbar />
      <div className="pt-20">
        {/* Cover */}
        <div className="relative h-72 md:h-96 overflow-hidden">
          <img src={campaign.coverImage || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80'}
            alt={campaign.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/40 to-transparent" />
          <button onClick={() => navigate(-1)}
            className="absolute top-6 left-6 flex items-center gap-2 bg-black/50 backdrop-blur-sm border border-white/10 text-white px-4 py-2 rounded-xl text-sm hover:bg-black/70 transition-all">
            <ArrowLeft size={15} /> Back
          </button>
          {campaign.featured && (
            <div className="absolute top-6 right-6 badge bg-brand-500/90 text-white">⭐ Featured</div>
          )}
        </div>

        <div className="max-w-6xl mx-auto px-4 -mt-16 relative">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main */}
            <div className="lg:col-span-2">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="badge bg-zinc-800 text-zinc-400 text-xs capitalize">{campaign.category}</span>
                  <span className={`badge text-xs ${statusCfg.bg}`}>{statusCfg.label}</span>
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">{campaign.title}</h1>
                <p className="text-zinc-400 leading-relaxed">{campaign.shortDescription}</p>
              </div>

              {/* Creator */}
              <div className="flex items-center gap-3 mb-8 p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                <div className="w-10 h-10 bg-brand-500/20 rounded-full flex items-center justify-center font-bold text-brand-400">
                  {campaign.creator?.name?.[0] || 'U'}
                </div>
                <div>
                  <p className="text-white font-medium">{campaign.creator?.name || 'Creator'}</p>
                  <p className="text-zinc-600 text-xs">{campaign.creator?.email}</p>
                </div>
                <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
                  className="ml-auto btn-ghost text-sm flex items-center gap-2">
                  <Share2 size={15} /> Share
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 bg-zinc-900 rounded-xl p-1 mb-6 border border-zinc-800">
                {['story', 'rewards', 'updates', 'backers'].map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-brand-500 text-white' : 'text-zinc-400 hover:text-white'}`}>
                    {t}
                  </button>
                ))}
              </div>

              {tab === 'story' && (
                <div className="prose prose-invert max-w-none">
                  <div className="text-zinc-300 leading-relaxed whitespace-pre-wrap bg-zinc-900/50 rounded-xl p-6 border border-zinc-800">
                    {campaign.description || 'This campaign is raising funds to make a meaningful impact. Every contribution helps bring this vision to life.'}
                  </div>
                </div>
              )}

              {tab === 'rewards' && (
                <div className="space-y-4">
                  {campaign.rewardTiers?.length > 0 ? campaign.rewardTiers.map((tier, i) => (
                    <div key={i} className="card p-5 border-zinc-800 hover:border-brand-500/30 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-white text-lg">{tier.name}</h3>
                          <p className="text-brand-400 font-bold">{formatCurrency(tier.minAmount)}+</p>
                        </div>
                        <button onClick={() => isLoggedIn ? setDonateOpen(true) : navigate('/login')}
                          className="btn-primary text-sm py-2">Back This</button>
                      </div>
                      <p className="text-zinc-400 text-sm mb-3">{tier.description}</p>
                      {tier.perks?.map((p, j) => (
                        <div key={j} className="flex items-center gap-2 text-sm text-zinc-500">
                          <CheckCircle size={14} className="text-brand-500" /> {p}
                        </div>
                      ))}
                    </div>
                  )) : (
                    <div className="text-center py-12 text-zinc-600">
                      <Heart size={32} className="mx-auto mb-3 opacity-40" />
                      <p>Back this campaign at any amount and earn rewards based on your donation tier.</p>
                    </div>
                  )}
                </div>
              )}

              {tab === 'updates' && (
                <div className="space-y-4">
                  {campaign.updates?.length > 0 ? campaign.updates.map((u, i) => (
                    <div key={i} className="card p-5 border-zinc-800">
                      <h3 className="font-semibold text-white mb-1">{u.title}</h3>
                      <p className="text-xs text-zinc-600 mb-3">{formatDate(u.createdAt)}</p>
                      <p className="text-zinc-400 text-sm">{u.content}</p>
                    </div>
                  )) : <p className="text-zinc-600 text-center py-12">No updates yet. Check back soon!</p>}
                </div>
              )}

              {tab === 'backers' && (
                <div className="space-y-3">
                  {donations.length > 0 ? donations.map((d, i) => (
                    <div key={i} className="flex items-center gap-3 p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                      <div className="w-8 h-8 bg-brand-500/20 rounded-full flex items-center justify-center text-xs font-bold text-brand-400">
                        {d.donor?.name?.[0] || '?'}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-white font-medium">{d.donor?.name || 'Anonymous'}</p>
                        {d.message && <p className="text-xs text-zinc-600">{d.message}</p>}
                      </div>
                      <span className="text-brand-400 font-semibold text-sm">{formatCurrency(d.amount)}</span>
                    </div>
                  )) : <p className="text-zinc-600 text-center py-12">Be the first to back this campaign!</p>}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              <div className="card p-6 border-zinc-800 sticky top-24">
                <div className="mb-5">
                  <p className="font-display text-3xl font-bold text-white mb-1">{formatCurrency(campaign.raisedAmount)}</p>
                  <p className="text-zinc-500 text-sm">raised of {formatCurrency(campaign.goalAmount)} goal</p>
                </div>

                {/* Progress */}
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-5">
                  <div className="progress-bar h-full" style={{ width: `${pct}%` }} />
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { icon: TrendingUp, val: `${pct}%`, label: 'Funded' },
                    { icon: Users, val: campaign.backers, label: 'Backers' },
                    { icon: Clock, val: `${days}d`, label: 'Left' },
                  ].map(({ icon: Icon, val, label }) => (
                    <div key={label} className="text-center p-3 bg-zinc-900 rounded-xl">
                      <Icon size={16} className="text-brand-400 mx-auto mb-1" />
                      <p className="font-bold text-white text-sm">{val}</p>
                      <p className="text-zinc-600 text-xs">{label}</p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => isLoggedIn ? setDonateOpen(true) : navigate('/login')}
                  disabled={campaign.status !== 'approved' && !DEMO_CAMPAIGNS.find(c=>c._id===id)}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed py-4 text-base"
                >
                  <Heart size={18} /> Back This Campaign
                </button>
                {!isLoggedIn && <p className="text-center text-xs text-zinc-600 mt-2">Sign in to donate</p>}

                {/* Gift card teaser */}
                <div className="mt-5 p-4 bg-brand-500/5 border border-brand-500/20 rounded-xl">
                  <p className="text-brand-400 text-xs font-semibold mb-2">🎁 Donate & Earn Rewards</p>
                  <div className="space-y-1">
                    {[['Bronze', '< ₹500', '₹100 card'], ['Silver', '₹500+', '₹300 card'], ['Gold', '₹2000+', '₹750 card'], ['Platinum', '₹5000+', '₹2000 voucher']].map(([tier, min, reward]) => (
                      <div key={tier} className="flex items-center justify-between text-xs">
                        <span className="text-zinc-500">{tier} ({min})</span>
                        <span className="text-zinc-300">{reward}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
      {donateOpen && <DonateModal campaign={campaign} onClose={() => setDonateOpen(false)} onSuccess={() => { setDonateOpen(false); }} />}
    </div>
  );
}
