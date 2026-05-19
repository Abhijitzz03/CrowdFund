import { useState, useEffect } from 'react';
import { Search, Download } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import api from '../../utils/api';
import { formatCurrency, formatDate, TIER_CONFIG } from '../../utils/helpers';

export default function AdminDonations() {
  const [donations, setDonations] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    api.get('/admin/donations')
      .then(r => {
        const d = r.data.donations || [];
        setDonations(d);
        setFiltered(d);
        setTotal(d.filter(x => x.paymentStatus === 'completed').reduce((sum, x) => sum + x.amount, 0));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(donations.filter(d =>
      d.donor?.name?.toLowerCase().includes(q) ||
      d.campaign?.title?.toLowerCase().includes(q) ||
      d.paymentId?.toLowerCase().includes(q)
    ));
  }, [search, donations]);

  const exportCSV = () => {
    const rows = [['Donor', 'Campaign', 'Amount', 'Status', 'Tier', 'Date']];
    filtered.forEach(d => rows.push([
      d.donor?.name || 'Anon', d.campaign?.title || '', d.amount,
      d.paymentStatus, d.rewardTier || '', formatDate(d.createdAt)
    ]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'donations.csv'; a.click();
  };

  const STATUS_COLORS = {
    completed: 'bg-green-400/10 text-green-400',
    pending: 'bg-yellow-400/10 text-yellow-400',
    failed: 'bg-red-400/10 text-red-400',
    refunded: 'bg-blue-400/10 text-blue-400',
  };

  return (
    <div className="flex min-h-screen bg-[#080808]">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-1">Donations</h1>
            <p className="text-zinc-500 text-sm">
              {donations.length} total · <span className="text-green-400 font-medium">{formatCurrency(total)} collected</span>
            </p>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input type="text" placeholder="Search..." value={search}
                onChange={e => setSearch(e.target.value)} className="input pl-9 w-56 py-2.5 text-sm" />
            </div>
            <button onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl text-sm transition-all">
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Completed', value: donations.filter(d => d.paymentStatus === 'completed').length, color: 'text-green-400' },
            { label: 'Pending', value: donations.filter(d => d.paymentStatus === 'pending').length, color: 'text-yellow-400' },
            { label: 'Failed', value: donations.filter(d => d.paymentStatus === 'failed').length, color: 'text-red-400' },
            { label: 'Gift Cards Issued', value: donations.filter(d => d.giftCardIssued).length, color: 'text-brand-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-zinc-500 text-sm">{label}</p>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-14 bg-zinc-900 rounded-xl animate-pulse" />)}</div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-zinc-800">
                    {['Donor', 'Campaign', 'Amount', 'Reward Tier', 'Gift Card', 'Status', 'Date'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} className="text-center py-12 text-zinc-600">No donations found</td></tr>
                  )}
                  {filtered.map(d => {
                    const tierCfg = d.rewardTier ? TIER_CONFIG[d.rewardTier] : null;
                    return (
                      <tr key={d._id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-brand-500/10 rounded-full flex items-center justify-center text-xs font-bold text-brand-400">
                              {d.donor?.name?.[0] || '?'}
                            </div>
                            <div>
                              <p className="text-white text-sm">{d.isAnonymous ? 'Anonymous' : (d.donor?.name || '—')}</p>
                              <p className="text-zinc-600 text-xs">{d.donor?.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-zinc-300 text-sm max-w-[180px] truncate">{d.campaign?.title || '—'}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-white">{formatCurrency(d.amount)}</span>
                        </td>
                        <td className="px-4 py-3">
                          {tierCfg ? (
                            <span className={`badge text-xs capitalize ${tierCfg.bg}`}>
                              {tierCfg.icon} {d.rewardTier}
                            </span>
                          ) : <span className="text-zinc-700 text-xs">—</span>}
                        </td>
                        <td className="px-4 py-3">
                          {d.giftCardCode ? (
                            <span className="font-mono text-xs text-zinc-400 bg-zinc-800 px-2 py-1 rounded">{d.giftCardCode.slice(0, 12)}...</span>
                          ) : <span className="text-zinc-700 text-xs">—</span>}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge text-xs capitalize ${STATUS_COLORS[d.paymentStatus] || 'bg-zinc-800 text-zinc-400'}`}>
                            {d.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-600">{formatDate(d.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
