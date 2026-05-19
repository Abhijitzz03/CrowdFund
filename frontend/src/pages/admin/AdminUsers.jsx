import { useState, useEffect } from 'react';
import { UserCheck, UserX, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminSidebar from '../../components/admin/AdminSidebar';
import api from '../../utils/api';
import { formatCurrency, formatDate, TIER_CONFIG } from '../../utils/helpers';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/users')
      .then(r => { setUsers(r.data.users || []); setFiltered(r.data.users || []); })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(users.filter(u => u.name.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)));
  }, [search, users]);

  const toggleStatus = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/status`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: data.isActive } : u));
      toast.success(data.isActive ? 'User activated' : 'User deactivated');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="flex min-h-screen bg-[#080808]">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-1">Users</h1>
            <p className="text-zinc-500 text-sm">{users.length} registered users</p>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input type="text" placeholder="Search users..." value={search}
              onChange={e => setSearch(e.target.value)} className="input pl-9 w-64 py-2.5 text-sm" />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-16 bg-zinc-900 rounded-xl animate-pulse" />)}</div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  {['User', 'Tier', 'Donated', 'Campaigns', 'Joined', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-12 text-zinc-600">No users found</td></tr>
                )}
                {filtered.map(u => {
                  const tierCfg = TIER_CONFIG[u.rewardTier || 'bronze'];
                  return (
                    <tr key={u._id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-brand-500/10 rounded-full flex items-center justify-center text-sm font-bold text-brand-400">
                            {u.name[0]}
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">{u.name}</p>
                            <p className="text-zinc-600 text-xs">{u.email || u.phone || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs capitalize ${tierCfg?.bg || 'tier-bronze'}`}>
                          {tierCfg?.icon} {u.rewardTier || 'bronze'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-white">{formatCurrency(u.totalDonated || 0)}</td>
                      <td className="px-4 py-3 text-sm text-zinc-400">{u.giftCards?.length || 0} rewards</td>
                      <td className="px-4 py-3 text-xs text-zinc-600">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${u.isActive ? 'bg-green-400/10 text-green-400' : 'bg-red-400/10 text-red-400'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleStatus(u._id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${
                            u.isActive
                              ? 'text-red-400 bg-red-400/10 hover:bg-red-400/20'
                              : 'text-green-400 bg-green-400/10 hover:bg-green-400/20'
                          }`}>
                          {u.isActive ? <><UserX size={12} /> Deactivate</> : <><UserCheck size={12} /> Activate</>}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
