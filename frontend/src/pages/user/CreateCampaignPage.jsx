import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Trash2, ChevronRight, ChevronLeft, Loader, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/common/Navbar';
import api from '../../utils/api';
import { CATEGORIES } from '../../utils/helpers';

const STEPS = ['Basics', 'Details', 'Rewards', 'Review'];

export default function CreateCampaignPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', shortDescription: '', description: '', category: '',
    goalAmount: '', endDate: '', coverImage: '',
    rewardTiers: [
      { name: 'Supporter', minAmount: 500, description: 'Thank you email + backer badge', perks: [] },
      { name: 'Champion', minAmount: 2000, description: 'Exclusive updates + name in credits', perks: [] },
    ],
    tags: '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addTier = () => {
    setForm(f => ({ ...f, rewardTiers: [...f.rewardTiers, { name: '', minAmount: '', description: '', perks: [] }] }));
  };
  const removeTier = (i) => setForm(f => ({ ...f, rewardTiers: f.rewardTiers.filter((_, idx) => idx !== i) }));
  const updateTier = (i, k, v) => setForm(f => ({
    ...f, rewardTiers: f.rewardTiers.map((t, idx) => idx === i ? { ...t, [k]: v } : t)
  }));

  const validate = () => {
    if (step === 0 && (!form.title || !form.category || !form.shortDescription)) {
      toast.error('Fill all required fields'); return false;
    }
    if (step === 1 && (!form.description || !form.goalAmount || !form.endDate)) {
      toast.error('Fill all required fields'); return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        ...form,
        goalAmount: Number(form.goalAmount),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        rewardTiers: form.rewardTiers.filter(t => t.name && t.minAmount)
      };
      await api.post('/campaigns', payload);
      toast.success('Campaign submitted for review! Admin will approve it shortly.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create campaign');
    } finally { setLoading(false); }
  };

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);

  return (
    <div className="min-h-screen bg-[#080808]">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display text-3xl font-bold text-white mb-2">Start a Campaign</h1>
          <p className="text-zinc-500 mb-8">Your campaign will be reviewed by our admin before going live.</p>

          {/* Steps */}
          <div className="flex items-center gap-0 mb-10">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center flex-1">
                <div className={`flex items-center gap-2 ${i <= step ? 'text-brand-400' : 'text-zinc-600'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                    i < step ? 'bg-brand-500 border-brand-500 text-white' :
                    i === step ? 'border-brand-500 text-brand-400' :
                    'border-zinc-700 text-zinc-600'
                  }`}>
                    {i < step ? <CheckCircle size={16} /> : i + 1}
                  </div>
                  <span className="text-xs font-medium hidden sm:block">{s}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`flex-1 h-px mx-2 ${i < step ? 'bg-brand-500' : 'bg-zinc-800'}`} />}
              </div>
            ))}
          </div>

          <div className="card p-8 border-zinc-800">
            {/* Step 0: Basics */}
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold text-white">Campaign Basics</h2>
                <div>
                  <label className="label">Campaign Title *</label>
                  <input type="text" placeholder="An inspiring, concise title" value={form.title}
                    onChange={e => set('title', e.target.value)} className="input" maxLength={80} />
                </div>
                <div>
                  <label className="label">Category *</label>
                  <select value={form.category} onChange={e => set('category', e.target.value)} className="input">
                    <option value="">Select a category...</option>
                    {CATEGORIES.slice(1).map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Short Description * <span className="text-zinc-600 text-xs">(max 200 chars)</span></label>
                  <textarea placeholder="One-line pitch for your campaign" value={form.shortDescription}
                    onChange={e => set('shortDescription', e.target.value)} className="input h-20 resize-none" maxLength={200} />
                  <p className="text-xs text-zinc-700 mt-1">{form.shortDescription.length}/200</p>
                </div>
                <div>
                  <label className="label">Cover Image URL</label>
                  <input type="url" placeholder="https://example.com/image.jpg" value={form.coverImage}
                    onChange={e => set('coverImage', e.target.value)} className="input" />
                  {form.coverImage && <img src={form.coverImage} alt="" className="mt-2 h-32 w-full object-cover rounded-xl" onError={e => e.target.style.display = 'none'} />}
                </div>
              </div>
            )}

            {/* Step 1: Details */}
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold text-white">Campaign Details</h2>
                <div>
                  <label className="label">Full Description *</label>
                  <textarea placeholder="Tell your story. What are you building? Why does it matter? How will the funds be used?" value={form.description}
                    onChange={e => set('description', e.target.value)} className="input h-40 resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Funding Goal (₹) *</label>
                    <input type="number" placeholder="50000" value={form.goalAmount} min={1000}
                      onChange={e => set('goalAmount', e.target.value)} className="input" />
                    <p className="text-xs text-zinc-700 mt-1">Minimum ₹1,000</p>
                  </div>
                  <div>
                    <label className="label">End Date *</label>
                    <input type="date" value={form.endDate} min={tomorrow.toISOString().split('T')[0]}
                      onChange={e => set('endDate', e.target.value)} className="input" />
                  </div>
                </div>
                <div>
                  <label className="label">Tags (comma-separated)</label>
                  <input type="text" placeholder="tech, sustainability, education" value={form.tags}
                    onChange={e => set('tags', e.target.value)} className="input" />
                </div>
              </div>
            )}

            {/* Step 2: Rewards */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-white">Reward Tiers</h2>
                  <button onClick={addTier} className="btn-ghost text-sm flex items-center gap-1.5">
                    <PlusCircle size={15} /> Add Tier
                  </button>
                </div>
                <p className="text-zinc-500 text-sm">Define rewards for your backers. Platform gift cards are issued automatically based on donation amount.</p>
                {form.rewardTiers.map((tier, i) => (
                  <div key={i} className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-brand-400 text-sm font-medium">Tier {i + 1}</span>
                      {i >= 0 && <button onClick={() => removeTier(i)} className="text-zinc-600 hover:text-red-400 transition-colors">
                        <Trash2 size={15} />
                      </button>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="label">Tier Name</label>
                        <input type="text" placeholder="Supporter" value={tier.name}
                          onChange={e => updateTier(i, 'name', e.target.value)} className="input py-2 text-sm" />
                      </div>
                      <div>
                        <label className="label">Min. Amount (₹)</label>
                        <input type="number" placeholder="500" value={tier.minAmount}
                          onChange={e => updateTier(i, 'minAmount', e.target.value)} className="input py-2 text-sm" />
                      </div>
                    </div>
                    <div>
                      <label className="label">Description</label>
                      <input type="text" placeholder="What do backers get?" value={tier.description}
                        onChange={e => updateTier(i, 'description', e.target.value)} className="input py-2 text-sm" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold text-white">Review & Submit</h2>
                <div className="bg-zinc-800/50 rounded-xl p-5 space-y-3 text-sm">
                  {[
                    ['Title', form.title],
                    ['Category', form.category],
                    ['Goal', `₹${Number(form.goalAmount).toLocaleString('en-IN')}`],
                    ['End Date', form.endDate],
                    ['Reward Tiers', `${form.rewardTiers.filter(t=>t.name).length} tiers`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between items-start">
                      <span className="text-zinc-500">{label}</span>
                      <span className="text-white font-medium text-right max-w-xs truncate">{value || '—'}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
                  <span className="text-yellow-400 text-lg">⚡</span>
                  <p className="text-yellow-400/80 text-xs leading-relaxed">
                    Your campaign will be reviewed by our admin team before going live. This usually takes 24-48 hours. You'll receive a notification once it's approved or if we need more information.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 mt-8">
              {step > 0 && (
                <button onClick={() => setStep(s => s - 1)} className="btn-ghost flex items-center gap-2">
                  <ChevronLeft size={16} /> Back
                </button>
              )}
              <div className="flex-1" />
              {step < STEPS.length - 1 ? (
                <button onClick={() => validate() && setStep(s => s + 1)} className="btn-primary flex items-center gap-2">
                  Next <ChevronRight size={16} />
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
                  {loading ? <Loader size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                  {loading ? 'Submitting...' : 'Submit Campaign'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
