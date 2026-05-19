import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, Flame, Gift, CreditCard, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { formatCurrency, TIER_CONFIG } from '../../utils/helpers';

const QUICK_AMOUNTS = [100, 500, 1000, 2000, 5000];

export default function DonateModal({ campaign, onClose, onSuccess }) {
  const { refreshUser } = useAuth();
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [anon, setAnon] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('form'); // form | success
  const [reward, setReward] = useState(null);
  

  const getTier = (amt) => {
    const n = Number(amt);
    if (n >= 5000) return 'platinum';
    if (n >= 2000) return 'gold';
    if (n >= 500) return 'silver';
    return 'bronze';
  };

  const tier = getTier(amount);
  const tierInfo = TIER_CONFIG[tier];

  const handlePay = async () => {
    const amt = Number(amount);
    if (!amt || amt < 1) return toast.error('Enter a valid amount');
    setLoading(true);

    try {
      const { data: orderData } = await api.post('/payments/create-order', {
        amount: amt, campaignId: campaign._id, message, isAnonymous: anon
      });

      if (orderData.demo) {
        // Demo mode - simulate payment
        const { data: verifyData } = await api.post('/payments/verify', {
          orderId: orderData.orderId,
          paymentId: 'demo_pay_' + Date.now(),
          donationId: orderData.donationId,
          demo: true
        });
        if (verifyData.success) {
          setReward(verifyData.giftCard);
          await refreshUser();
          setStep('success');
          onSuccess?.();
        }
        return;
      }

      // Real Razorpay
      const options = {
        key: orderData.key,
        amount: amt * 100,
        currency: 'INR',
        name: 'CrowdFund',
        description: `Backing: ${campaign.title}`,
        order_id: orderData.orderId,
        handler: async (response) => {
          try {
            const { data } = await api.post('/payments/verify', {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              donationId: orderData.donationId
            });
            if (data.success) {
              setReward(data.giftCard);
              await refreshUser();
              setStep('success');
              onSuccess?.();
            }
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: { name: '', email: '', contact: '' },
        theme: { color: '#f97316' },
        modal: { ondismiss: () => setLoading(false) }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full text-center animate-slide-up">
          <div className="w-20 h-20 bg-brand-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Gift size={40} className="text-brand-400" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">Thank You! 🎉</h2>
          <p className="text-zinc-400 mb-6">Your donation of {formatCurrency(Number(amount))} was successful!</p>

          {reward && (
            <div className={`${TIER_CONFIG[reward.tier]?.bg || 'tier-bronze'} rounded-xl p-5 mb-6`}>
              <p className="text-sm font-medium mb-1">🎁 Your Reward</p>
              <p className="font-display text-xl font-bold" style={{ color: TIER_CONFIG[reward.tier]?.color }}>
                {reward.tier?.toUpperCase()} Reward
              </p>
              <p className="text-sm mt-2">{reward.description}</p>
              <div className="mt-3 bg-black/20 rounded-lg px-4 py-2 font-mono text-sm font-medium tracking-widest">
                {reward.code}
              </div>
            </div>
          )}
          <p className="text-xs text-zinc-600 mb-6">Gift card code sent to your email</p>
          <button onClick={onClose} className="btn-primary w-full">Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Flame size={20} className="text-brand-400" />
            <h2 className="font-display text-xl font-bold text-white">Back This Campaign</h2>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-all">
            <X size={18} />
          </button>
        </div>

        <p className="text-zinc-500 text-sm mb-6 line-clamp-1">{campaign.title}</p>

        {/* Quick amounts */}
        <div className="grid grid-cols-5 gap-2 mb-4">
          {QUICK_AMOUNTS.map(a => (
            <button
              key={a}
              onClick={() => setAmount(String(a))}
              className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                amount === String(a)
                  ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                  : 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white'
              }`}
            >
              ₹{a >= 1000 ? a/1000 + 'k' : a}
            </button>
          ))}
        </div>

        <div className="relative mb-4">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-semibold">₹</span>
          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="input pl-8"
            min="1"
          />
        </div>

        {/* Reward preview */}
        {amount > 0 && (
          <div className={`${TIER_CONFIG[tier]?.bg || 'tier-bronze'} rounded-xl p-4 mb-4 flex items-center gap-3`}>
            <span className="text-2xl">{tierInfo?.icon}</span>
            <div>
              <p className="text-xs opacity-70">You'll earn</p>
              <p className="font-semibold capitalize" style={{ color: tierInfo?.color }}>{tier} Reward</p>
            </div>
          </div>
        )}

        <textarea
          placeholder="Leave a message (optional)"
          value={message}
          onChange={e => setMessage(e.target.value)}
          className="input mb-4 h-20 resize-none"
        />

        <label className="flex items-center gap-2 text-sm text-zinc-400 mb-6 cursor-pointer">
          <input type="checkbox" checked={anon} onChange={e => setAnon(e.target.checked)} className="accent-brand-500" />
          Donate anonymously
        </label>

        <button
          onClick={handlePay}
          disabled={loading || !amount}
          className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader size={18} className="animate-spin" /> : <CreditCard size={18} />}
          {loading ? 'Processing...' : `Pay ${amount ? formatCurrency(Number(amount)) : ''}`}
        </button>
        <p className="text-center text-xs text-zinc-600 mt-3">🔒 Secured by Razorpay · Demo mode active</p>
      </div>
    </div>
  );
}
