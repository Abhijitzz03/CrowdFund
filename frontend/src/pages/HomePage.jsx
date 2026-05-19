import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, TrendingUp, Shield, Gift, Users, Zap, ChevronRight, Star } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import CampaignCard from '../components/common/CampaignCard';
import { DEMO_CAMPAIGNS, formatCurrency, TIER_CONFIG } from '../utils/helpers';
import api from '../utils/api';

const STATS = [
  { label: 'Total Raised', value: '₹4.2 Cr+', icon: TrendingUp },
  { label: 'Campaigns Funded', value: '1,240+', icon: Flame },
  { label: 'Happy Backers', value: '28,000+', icon: Users },
  { label: 'Rewards Given', value: '15,000+', icon: Gift },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Discover Campaigns', desc: 'Browse hundreds of verified campaigns across tech, arts, education, and more.' },
  { step: '02', title: 'Back What You Love', desc: 'Donate any amount and support creators and causes you believe in.' },
  { step: '03', title: 'Earn Rewards', desc: 'Get exclusive gift cards and perks based on your contribution tier.' },
];

export default function HomePage() {
  const [campaigns, setCampaigns] = useState(DEMO_CAMPAIGNS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/campaigns/featured')
      .then(r => { if (r.data.campaigns?.length) setCampaigns(r.data.campaigns); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] gradient-mesh">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-brand-500/8 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-40 left-1/4 w-[300px] h-[200px] bg-orange-600/5 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-full px-4 py-2 text-sm font-medium mb-8">
            <Zap size={14} /> Now with reward-based giving · Earn as you back
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-black text-white leading-[1.05] mb-6">
            Fund What{' '}
            <span className="text-brand-500 text-glow">Matters.</span>
            <br />
            <span className="text-zinc-400 text-4xl md:text-5xl font-bold">Earn While You Give.</span>
          </h1>

          <p className="text-zinc-400 text-xl leading-relaxed max-w-2xl mx-auto mb-10">
            India's most rewarding crowdfunding platform. Back projects you believe in,
            support passionate creators, and earn exclusive gifts — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/campaigns">
              <button className="btn-primary text-base px-8 py-4 flex items-center gap-2 group">
                Explore Campaigns
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <Link to="/register">
              <button className="btn-outline text-base px-8 py-4">Start a Campaign</button>
            </Link>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="w-10 h-10 bg-brand-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Icon size={20} className="text-brand-400" />
                </div>
                <p className="font-display text-3xl font-bold text-white mb-1">{value}</p>
                <p className="text-zinc-600 text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Campaigns */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-2">Trending Now</p>
              <h2 className="section-title">Featured Campaigns</h2>
            </div>
            <Link to="/campaigns" className="hidden md:flex items-center gap-2 text-brand-400 hover:text-brand-300 font-medium text-sm transition-colors">
              View all <ChevronRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1,2,3].map(i => <div key={i} className="h-80 bg-zinc-900 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.slice(0, 3).map(c => <CampaignCard key={c._id} campaign={c} />)}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/campaigns">
              <button className="btn-outline">Browse All Campaigns <ArrowRight size={16} className="inline ml-1" /></button>
            </Link>
          </div>
        </div>
      </section>

      {/* Reward Tiers */}
      <section className="py-20 px-4 bg-zinc-950/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-2">Reward Program</p>
            <h2 className="section-title mb-4">The More You Give, The More You Get</h2>
            <p className="text-zinc-500 max-w-xl mx-auto">Every donation earns you exclusive rewards. Unlock higher tiers for premium gift cards and experiences.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Object.entries(TIER_CONFIG).map(([tier, cfg]) => (
              <div key={tier} className="card p-6 relative overflow-hidden group hover:glow-orange">
                <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-10 group-hover:opacity-20 transition-opacity"
                  style={{ background: cfg.color }} />
                <div className="text-3xl mb-4">{cfg.icon}</div>
                <h3 className="font-display font-bold text-xl mb-1" style={{ color: cfg.color }}>{cfg.label}</h3>
                <p className="text-zinc-600 text-sm mb-4">
                  {cfg.min >= 5000 ? `₹${cfg.min/1000}k+` : cfg.min >= 1000 ? `₹${cfg.min/1000}k+` : `From ₹${cfg.min}`}
                </p>
                <ul className="space-y-2">
                  {[
                    tier === 'bronze' && '₹100 Gift Card',
                    tier === 'silver' && '₹300 Amazon Card',
                    tier === 'gold' && '₹750 Flipkart Card',
                    tier === 'platinum' && '₹2000 Premium Voucher',
                    'Thank you email',
                    'Backer badge',
                    tier !== 'bronze' && 'Priority support',
                  ].filter(Boolean).slice(0, 3).map((perk, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-zinc-400">
                      <span className="text-brand-500 mt-0.5">✓</span> {perk}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-2">Simple Process</p>
            <h2 className="section-title">How CrowdFund Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map(({ step, title, desc }) => (
              <div key={step} className="text-center group">
                <div className="w-16 h-16 bg-brand-500/10 border border-brand-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-brand-500/20 transition-colors">
                  <span className="font-mono font-bold text-brand-400">{step}</span>
                </div>
                <h3 className="font-display font-semibold text-xl text-white mb-3">{title}</h3>
                <p className="text-zinc-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="relative bg-gradient-to-br from-brand-600 via-brand-500 to-orange-400 rounded-3xl p-12 text-center overflow-hidden">
            <div className="absolute inset-0 bg-black/10" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-white text-sm font-medium mb-6">
                <Star size={14} /> Join 28,000+ backers
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-black text-white mb-4">
                Ready to Make a Difference?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                Start your campaign today or back a project that inspires you. Either way, you'll be part of something amazing.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <button className="bg-white text-brand-600 font-bold px-8 py-4 rounded-xl hover:bg-zinc-100 transition-colors">
                    Start for Free
                  </button>
                </Link>
                <Link to="/campaigns">
                  <button className="bg-white/10 text-white border border-white/30 font-semibold px-8 py-4 rounded-xl hover:bg-white/20 transition-colors">
                    Explore Campaigns
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-8 text-zinc-700">
            {[
              { icon: Shield, label: 'Bank-level Security' },
              { icon: Zap, label: 'Instant Payouts' },
              { icon: Users, label: '24/7 Support' },
              { icon: Star, label: '4.9★ Rated' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm">
                <Icon size={16} className="text-zinc-600" /> {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
