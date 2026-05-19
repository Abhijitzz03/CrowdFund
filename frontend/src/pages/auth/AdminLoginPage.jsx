import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail, Eye, EyeOff, Loader, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async () => {
    if (!form.email || !form.password) return toast.error('Fill all fields');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/admin/login', form);
      login(data.token, data.user);
      toast.success('Welcome, Admin!');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Admin login failed');
    } finally { setLoading(false); }
  };

  const seedAdmin = async () => {
    try {
      const { data } = await api.post('/auth/seed-admin');
      toast.success(data.message);
      setForm({ email: data.email || 'admin@crowdfund.com', password: 'Admin@123' });
    } catch (err) {
      toast.error('Seeding failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-6" style={{
      background: 'radial-gradient(ellipse at center, rgba(234,88,12,0.05) 0%, #080808 70%)'
    }}>
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-500/10 border border-brand-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={32} className="text-brand-400" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Admin Portal</h1>
          <p className="text-zinc-500 text-sm">Restricted access — authorized personnel only</p>
        </div>

        <div className="card p-8">
          {/* Warning */}
          <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6">
            <AlertTriangle size={16} className="text-yellow-500 mt-0.5 shrink-0" />
            <p className="text-yellow-500/80 text-xs leading-relaxed">
              This is a restricted admin area. All access attempts are logged. Unauthorized access is prohibited.
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="label">Admin Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input type="email" placeholder="admin@crowdfund.com" value={form.email}
                  onChange={e => set('email', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  className="input pl-10" />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                  onChange={e => set('password', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  className="input pl-10 pr-10" />
                <button onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <button onClick={handleLogin} disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 mb-4">
            {loading ? <Loader size={16} className="animate-spin" /> : <Shield size={16} />}
            {loading ? 'Authenticating...' : 'Access Admin Panel'}
          </button>

          {/* Demo seed button */}
          <button onClick={seedAdmin} className="w-full py-2.5 text-sm text-zinc-500 hover:text-zinc-300 border border-zinc-800 hover:border-zinc-600 rounded-xl transition-all">
            🌱 Seed Demo Admin Account
          </button>
          <p className="text-xs text-zinc-700 text-center mt-2">Demo: admin@crowdfund.com / Admin@123</p>
        </div>

        <p className="text-center mt-6">
          <Link to="/login" className="text-zinc-500 hover:text-zinc-300 text-sm transition-colors">
            ← Back to User Login
          </Link>
        </p>
      </div>
    </div>
  );
}
