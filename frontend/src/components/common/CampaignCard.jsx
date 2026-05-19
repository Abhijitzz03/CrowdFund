import { Link } from 'react-router-dom';
import { Clock, Users, TrendingUp } from 'lucide-react';
import { formatCurrency, getDaysLeft, getPercent, TIER_CONFIG } from '../../utils/helpers';

export default function CampaignCard({ campaign }) {
  const pct = getPercent(campaign.raisedAmount, campaign.goalAmount);
  const days = getDaysLeft(campaign.endDate);
  const cat = campaign.category;

  return (
    <Link to={`/campaigns/${campaign._id}`}>
      <div className="card group hover:-translate-y-1 transition-transform duration-300 h-full flex flex-col">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={campaign.coverImage || `https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=70`}
            alt={campaign.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=70'; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-transparent to-transparent" />
          {campaign.featured && (
            <div className="absolute top-3 left-3 badge bg-brand-500/90 text-white text-xs">⭐ Featured</div>
          )}
          <div className="absolute top-3 right-3">
            <span className="badge bg-black/60 text-zinc-300 text-xs capitalize">{cat}</span>
          </div>
          <div className="absolute bottom-3 left-3">
            <span className={`badge text-xs capitalize ${
              pct >= 100 ? 'bg-green-500/20 text-green-400' :
              pct >= 75 ? 'bg-brand-500/20 text-brand-400' :
              'bg-zinc-800 text-zinc-400'
            }`}>
              <TrendingUp size={10} /> {pct}% funded
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col flex-1">
          <h3 className="font-display font-semibold text-white text-lg leading-tight mb-2 line-clamp-2 group-hover:text-brand-400 transition-colors">
            {campaign.title}
          </h3>
          <p className="text-zinc-500 text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
            {campaign.shortDescription || campaign.description?.slice(0, 100) + '...'}
          </p>

          {/* Progress */}
          <div className="mb-4">
            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div className="progress-bar h-full" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="font-semibold text-white">{formatCurrency(campaign.raisedAmount)}</p>
              <p className="text-zinc-600 text-xs">of {formatCurrency(campaign.goalAmount)}</p>
            </div>
            <div className="flex items-center gap-3 text-zinc-500">
              <span className="flex items-center gap-1"><Users size={13} /> {campaign.backers}</span>
              <span className="flex items-center gap-1"><Clock size={13} /> {days}d left</span>
            </div>
          </div>

          {/* Creator */}
          <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center gap-2">
            <div className="w-6 h-6 bg-brand-500/20 rounded-full flex items-center justify-center text-xs font-bold text-brand-400">
              {campaign.creator?.name?.[0] || 'U'}
            </div>
            <span className="text-xs text-zinc-500">by <span className="text-zinc-400">{campaign.creator?.name || 'Anonymous'}</span></span>
          </div>
        </div>
      </div>
    </Link>
  );
}
