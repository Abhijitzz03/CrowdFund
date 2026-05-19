import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Mail, Lock, User, Phone, Eye, EyeOff, Loader, KeyRound, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('register'); // register | verify
  const [userId, setUserId] = useState('');
  const [otp, setOtp] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) return toast.error('Fill all required fields');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      setUserId(data.userId);
      setStep('verify');
      toast.success('OTP sent! Check your email (and console for demo)');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handleVerify = async () => {
    if (!otp || otp.length !== 6) return toast.error('Enter 6-digit OTP');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { userId, otp });
      login(data.token, data.user);
      toast.success('Account verified! Welcome to CrowdFund 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#080808] gradient-mesh flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 flex-col justify-center p-16 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-500/8 rounded-full blur-[100px]" />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2 mb-16">
            <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
              <Flame size={22} className="text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-white">CrowdFund</span>
          </Link>
          <h2 className="font-display text-5xl font-black text-white leading-tight mb-6">
            Join the<br />movement.
          </h2>
          <p className="text-zinc-500 text-lg leading-relaxed max-w-sm">
            Create your account and start backing campaigns or launching your own in minutes.
          </p>
          <div className="mt-12 space-y-5">
            {[
              { tier: '🥉', label: 'Bronze', desc: '₹100 gift card on first donation' },
              { tier: '🥈', label: 'Silver', desc: '₹300 Amazon card at ₹500+' },
              { tier: '🥇', label: 'Gold', desc: '₹750 Flipkart card at ₹2000+' },
              { tier: '💎', label: 'Platinum', desc: '₹2000 voucher at ₹5000+' },
            ].map(({ tier, label, desc }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xl">{tier}</span>
                <div>
                  <p className="text-white text-sm font-medium">{label} Tier</p>
                  <p className="text-zinc-600 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
              <Flame size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">CrowdFund</span>
          </Link>

          <div className="card p-8">
            {step === 'register' ? (
              <>
                <h1 className="font-display text-2xl font-bold text-white mb-2">Create Account</h1>
                <p className="text-zinc-500 text-sm mb-8">
                  Already have an account? <Link to="/login" className="text-brand-400 hover:text-brand-300">Sign in</Link>
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="label">Full Name *</label>
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input type="text" placeholder="Priya Sharma" value={form.name}
                        onChange={e => set('name', e.target.value)} className="input pl-10" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Email Address *</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input type="email" placeholder="you@example.com" value={form.email}
                        onChange={e => set('email', e.target.value)} className="input pl-10" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Phone (optional)</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input type="tel" placeholder="+91 98765 43210" value={form.phone}
                        onChange={e => set('phone', e.target.value)} className="input pl-10" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Password *</label>
                    <div className="relative">
                      <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" value={form.password}
                        onChange={e => set('password', e.target.value)} className="input pl-10 pr-10" />
                      <button onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button onClick={handleRegister} disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
                  {loading && <Loader size={16} className="animate-spin" />}
                  Create Account
                </button>
                <p className="text-xs text-zinc-600 text-center mt-4">By registering, you agree to our Terms of Service and Privacy Policy.</p>
              </>
            ) : (
              <>
                <div className="w-14 h-14 bg-brand-500/10 rounded-2xl flex items-center justify-center mb-6">
                  <KeyRound size={28} className="text-brand-400" />
                </div>
                <h1 className="font-display text-2xl font-bold text-white mb-2">Verify Your Email</h1>
                <p className="text-zinc-500 text-sm mb-8">
                  We sent a 6-digit OTP to <span className="text-white font-medium">{form.email}</span><br />
                  <span className="text-xs text-zinc-600">(Check server console for demo OTP)</span>
                </p>

                <div className="mb-6">
                  <label className="label">Enter OTP</label>
                  <input type="text" placeholder="123456" maxLength={6} value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                    onKeyDown={e => e.key === 'Enter' && handleVerify()}
                    className="input text-center tracking-[0.5em] font-mono text-xl"
                  />
                </div>

                <button onClick={handleVerify} disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
                  {loading ? <Loader size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                  Verify & Get Started
                </button>
                <button onClick={() => setStep('register')} className="w-full text-center text-sm text-zinc-500 hover:text-white mt-4 transition-colors">
                  ← Back to registration
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
