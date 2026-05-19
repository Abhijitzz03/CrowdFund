import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Eye, Star, StarOff, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminSidebar from '../../components/admin/AdminSidebar';
import api from '../../utils/api';
import { formatCurrency, formatDate, getPercent, STATUS_CONFIG } from '../../utils/helpers';

const STATUS_TABS = ['all', 'pending', 'approved', 'rejected', 'completed'];

export default function AdminCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [noteModal, setNoteModal] = useState(null); // { campaign, action }
  const [note, setNote] = useState('');
  const [actioning, setActioning] = useState('');

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const { data } = await api.get(`/admin/campaigns${params}`);
      setCampaigns(data.campaigns || []);
    } catch (err) {
      toast.error('Failed to load campaigns');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchCampaigns(); }, [statusFilter]);

  const handleAction = async (id, status) => {
    setActioning(id + status);
    try {
      await api.patch(`/admin/campaigns/${id}/status`, { status, adminNote: note });
      toast.success(`Campaign ${status}!`);
      fetchCampaigns();
      setNoteModal(null);
      setNote('');
    } catch (err) {
      toast.error('Action failed');
    } finally { setActioning(''); }
  };

  const handleFeature = async (id) => {
    try {
      const { data } = await api.patch(`/admin/campaigns/${id}/feature`);
      toast.success(data.featured ? 'Campaign featured!' : 'Removed from featured');
      fetchCampaigns();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="flex min-h-screen bg-[#080808]">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white mb-1">Campaigns</h1>
          <p className="text-zinc-500 text-sm">Review and manage all campaigns</p>
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {STATUS_TABS.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize border transition-all ${
                statusFilter === s ? 'bg-brand-500 border-brand-500 text-white' : 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white'
              }`}>
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-28 bg-zinc-900 rounded-2xl animate-pulse" />)}</div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-20 text-zinc-600">
            <p className="text-5xl mb-4">📂</p>
            <p>No campaigns in this category</p>
          </div>
        ) : (
          <div className="space-y-4">
            {campaigns.map(c => {
              const cfg = STATUS_CONFIG[c.status];
              const pct = getPercent(c.raisedAmount, c.goalAmount);
              return (
                <div key={c._id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-colors">
                  <div className="flex gap-4">
                    <img src={c.coverImage || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=120&q=60'}
                      alt="" className="w-20 h-20 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-white text-lg leading-tight">{c.title}</h3>
                        <span className={`badge text-xs ${cfg?.bg}`}>{cfg?.label}</span>
                        {c.featured && <span className="badge bg-yellow-500/20 text-yellow-400 text-xs">⭐ Featured</span>}
                      </div>
                      <p className="text-zinc-500 text-sm mb-2 truncate">{c.shortDescription}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-zinc-600">
                        <span>By <span className="text-zinc-400">{c.creator?.name}</span></span>
                        <span>Goal: <span className="text-zinc-400">{formatCurrency(c.goalAmount)}</span></span>
                        <span>Raised: <span className="text-green-400">{formatCurrency(c.raisedAmount)} ({pct}%)</span></span>
                        <span>Backers: <span className="text-zinc-400">{c.backers}</span></span>
                        <span>Submitted: <span className="text-zinc-400">{formatDate(c.createdAt)}</span></span>
                      </div>
                      {c.adminNote && (
                        <div className="mt-2 text-xs text-zinc-600 bg-zinc-800 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                          <MessageSquare size={11} /> Note: {c.adminNote}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      {/* View */}
                      <a href={`/campaigns/${c._id}`} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-all">
                        <Eye size={13} /> View
                      </a>
                      {/* Feature toggle */}
                      <button onClick={() => handleFeature(c._id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-yellow-400 bg-zinc-800 hover:bg-yellow-400/10 transition-all">
                        {c.featured ? <StarOff size={13} /> : <Star size={13} />}
                        {c.featured ? 'Unfeature' : 'Feature'}
                      </button>
                      {/* Approve */}
                      {c.status !== 'approved' && (
                        <button onClick={() => handleAction(c._id, 'approved')}
                          disabled={!!actioning}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-green-400 bg-green-400/10 hover:bg-green-400/20 transition-all disabled:opacity-50">
                          <CheckCircle size={13} /> Approve
                        </button>
                      )}
                      {/* Reject */}
                      {c.status !== 'rejected' && (
                        <button onClick={() => setNoteModal({ campaign: c, action: 'rejected' })}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-red-400 bg-red-400/10 hover:bg-red-400/20 transition-all">
                          <XCircle size={13} /> Reject
                        </button>
                      )}
                      {/* Pause */}
                      {c.status === 'approved' && (
                        <button onClick={() => handleAction(c._id, 'paused')}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-zinc-400 bg-zinc-800 hover:bg-zinc-700 transition-all">
                          <Clock size={13} /> Pause
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Reject/Note modal */}
        {noteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full">
              <h3 className="font-display text-lg font-bold text-white mb-2">
                {noteModal.action === 'rejected' ? 'Reject Campaign' : 'Action'}
              </h3>
              <p className="text-zinc-500 text-sm mb-4">Optionally add a note for the creator:</p>
              <textarea value={note} onChange={e => setNote(e.target.value)}
                placeholder="Reason for rejection or feedback..." className="input h-28 resize-none mb-4" />
              <div className="flex gap-3">
                <button onClick={() => { setNoteModal(null); setNote(''); }} className="flex-1 btn-ghost">Cancel</button>
                <button onClick={() => handleAction(noteModal.campaign._id, noteModal.action)}
                  className="flex-1 btn-primary bg-red-500 hover:bg-red-600">
                  Confirm Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
