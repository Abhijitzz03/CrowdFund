import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Mail, Lock, Eye, EyeOff, Loader, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('password'); // password | otp
  const [step, setStep] = useState('input'); // input | otp-verify
  const [form, setForm] = useState({ email: '', password: '', otp: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePasswordLogin = async () => {
    if (!form.email || !form.password) return toast.error('Fill all fields');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleSendOTP = async () => {
    if (!form.email) return toast.error('Enter your email');
    setLoading(true);
    try {
      await api.post('/auth/send-otp', { email: form.email });
      toast.success('OTP sent to your email!');
      setStep('otp-verify');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const handleOTPLogin = async () => {
    if (!form.otp || form.otp.length !== 6) return toast.error('Enter 6-digit OTP');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/otp-login', { email: form.email, otp: form.otp });
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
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
            Welcome<br />back, backer.
          </h2>
          <p className="text-zinc-500 text-lg leading-relaxed max-w-sm">
            Sign in to manage your campaigns, track donations, and claim your rewards.
          </p>
          <div className="mt-12 grid grid-cols-1 gap-4">
            {['🥇 Gold tier rewards waiting', '📊 Real-time campaign tracking', '🎁 Gift cards & exclusive perks'].map(item => (
              <div key={item} className="flex items-center gap-3 text-zinc-400 text-sm">
                <div className="w-1.5 h-1.5 bg-brand-500 rounded-full" />{item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
              <Flame size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">CrowdFund</span>
          </Link>

          <div className="card p-8">
            <h1 className="font-display text-2xl font-bold text-white mb-2">Sign In</h1>
            <p className="text-zinc-500 text-sm mb-8">
              Don't have an account? <Link to="/register" className="text-brand-400 hover:text-brand-300">Register free</Link>
            </p>

            {/* Mode toggle */}
            <div className="flex bg-zinc-800 rounded-xl p-1 mb-6">
              {[['password', 'Password'], ['otp', 'OTP Login']].map(([m, label]) => (
                <button key={m} onClick={() => { setMode(m); setStep('input'); }}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === m ? 'bg-brand-500 text-white shadow' : 'text-zinc-400 hover:text-white'}`}>
                  {label}
                </button>
              ))}
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input type="email" placeholder="you@example.com" value={form.email}
                  onChange={e => set('email', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (mode === 'password' ? handlePasswordLogin() : step === 'input' ? handleSendOTP() : handleOTPLogin())}
                  className="input pl-10"
                  disabled={step === 'otp-verify'}
                />
              </div>
            </div>

            {mode === 'password' && (
              <div className="mb-6">
                <label className="label">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                    onChange={e => set('password', e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handlePasswordLogin()}
                    className="input pl-10 pr-10"
                  />
                  <button onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'otp' && step === 'otp-verify' && (
              <div className="mb-6">
                <label className="label">Enter 6-digit OTP</label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input type="text" placeholder="123456" maxLength={6} value={form.otp}
                    onChange={e => set('otp', e.target.value.replace(/\D/g, ''))}
                    onKeyDown={e => e.key === 'Enter' && handleOTPLogin()}
                    className="input pl-10 tracking-widest text-center font-mono text-lg"
                  />
                </div>
                <p className="text-xs text-zinc-600 mt-2">OTP sent to {form.email}. Check console for demo OTP.</p>
              </div>
            )}

            <button
              onClick={mode === 'password' ? handlePasswordLogin : step === 'input' ? handleSendOTP : handleOTPLogin}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader size={16} className="animate-spin" />}
              {mode === 'password' ? 'Sign In' : step === 'input' ? 'Send OTP' : 'Verify & Sign In'}
            </button>

            {mode === 'otp' && step === 'otp-verify' && (
              <button onClick={() => setStep('input')} className="w-full text-center text-sm text-zinc-500 hover:text-white mt-3 transition-colors">
                ← Change email
              </button>
            )}
          </div>

          <p className="text-center text-zinc-600 text-xs mt-6">
            Admin? <Link to="/admin/login" className="text-zinc-400 hover:text-white transition-colors">Admin Login →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
