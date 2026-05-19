import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import CampaignCard from '../../components/common/CampaignCard';
import api from '../../utils/api';
import { CATEGORIES, DEMO_CAMPAIGNS } from '../../utils/helpers';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ category, sort, page, limit: 12 });
      if (search) params.set('search', search);
      const { data } = await api.get(`/campaigns?${params}`);
      setCampaigns(data.campaigns?.length ? data.campaigns : DEMO_CAMPAIGNS);
      setTotalPages(data.pages || 1);
    } catch {
      setCampaigns(DEMO_CAMPAIGNS);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchCampaigns(); }, [category, sort, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCampaigns();
  };

  const SORTS = [
    { value: '-createdAt', label: 'Newest' },
    { value: '-raisedAmount', label: 'Most Funded' },
    { value: '-backers', label: 'Most Backed' },
    { value: 'endDate', label: 'Ending Soon' },
  ];

  return (
    <div className="min-h-screen bg-[#080808]">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-10">
            <p className="text-brand-500 text-sm font-semibold uppercase tracking-widest mb-2">Discover</p>
            <h1 className="font-display text-4xl font-bold text-white mb-4">Explore Campaigns</h1>
            <p className="text-zinc-500">Back projects that inspire you and earn exclusive rewards</p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <form onSubmit={handleSearch} className="flex-1 relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search campaigns..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-12 pr-12"
              />
              {search && (
                <button type="button" onClick={() => { setSearch(''); fetchCampaigns(); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                  <X size={16} />
                </button>
              )}
            </form>
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="input md:w-44 cursor-pointer">
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide">
            {CATEGORIES.map(({ value, label, emoji }) => (
              <button key={value} onClick={() => { setCategory(value); setPage(1); }}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                  category === value
                    ? 'bg-brand-500 border-brand-500 text-white'
                    : 'bg-transparent border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
                }`}>
                {emoji && <span className="mr-1.5">{emoji}</span>}{label}
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-80 bg-zinc-900 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="font-display text-xl text-white mb-2">No campaigns found</h3>
              <p className="text-zinc-500">Try a different search or category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {campaigns.map(c => <CampaignCard key={c._id} campaign={c} />)}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-medium border transition-all ${
                    page === p
                      ? 'bg-brand-500 border-brand-500 text-white'
                      : 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
                  }`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
