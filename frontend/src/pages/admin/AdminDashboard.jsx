import { useState, useEffect } from 'react';
import { Users, FolderOpen, CreditCard, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import api from '../../utils/api';
import { formatCurrency, formatDate, STATUS_CONFIG } from '../../utils/helpers';

function StatCard({ icon: Icon, label, value, sub, color = 'text-brand-400' }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
      <div className={`w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center mb-4`}>
        <Icon size={20} className={color} />
      </div>
      <p className="font-display text-3xl font-bold text-white mb-1">{value}</p>
      <p className="text-zinc-500 text-sm">{label}</p>
      {sub && <p className="text-zinc-700 text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex min-h-screen bg-[#080808]">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white mb-1">Dashboard</h1>
          <p className="text-zinc-500 text-sm">Overview of your platform activity</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1,2,3,4].map(i => <div key={i} className="h-32 bg-zinc-900 rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard icon={FolderOpen} label="Total Campaigns" value={data?.stats?.totalCampaigns || 0} sub={`${data?.stats?.pendingCampaigns || 0} pending review`} color="text-blue-400" />
              <StatCard icon={Users} label="Total Users" value={data?.stats?.totalUsers || 0} color="text-purple-400" />
              <StatCard icon={CreditCard} label="Total Raised" value={formatCurrency(data?.stats?.totalRaised || 0)} color="text-green-400" />
              <StatCard icon={TrendingUp} label="Approved Campaigns" value={data?.stats?.approvedCampaigns || 0} sub={`${data?.stats?.completedCampaigns || 0} completed`} color="text-brand-400" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent campaigns */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-white mb-5">Recent Campaigns</h2>
                <div className="space-y-3">
                  {data?.recentCampaigns?.length === 0 && <p className="text-zinc-600 text-sm">No campaigns yet</p>}
                  {data?.recentCampaigns?.slice(0, 6).map(c => {
                    const cfg = STATUS_CONFIG[c.status];
                    return (
                      <div key={c._id} className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl">
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-medium truncate">{c.title}</p>
                          <p className="text-zinc-600 text-xs">{c.creator?.name} · {formatDate(c.createdAt)}</p>
                        </div>
                        <span className={`badge text-xs ${cfg?.bg}`}>{cfg?.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent donations */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-white mb-5">Recent Donations</h2>
                <div className="space-y-3">
                  {data?.recentDonations?.length === 0 && <p className="text-zinc-600 text-sm">No donations yet</p>}
                  {data?.recentDonations?.slice(0, 6).map(d => (
                    <div key={d._id} className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl">
                      <div className="w-8 h-8 bg-brand-500/20 rounded-full flex items-center justify-center text-xs font-bold text-brand-400">
                        {d.donor?.name?.[0] || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium">{d.donor?.name || 'Anonymous'}</p>
                        <p className="text-zinc-600 text-xs truncate">{d.campaign?.title}</p>
                      </div>
                      <span className="text-green-400 font-bold text-sm">{formatCurrency(d.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
