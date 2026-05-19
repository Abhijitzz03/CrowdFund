import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get user rewards/gift cards
router.get('/my', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('giftCards rewardPoints rewardTier totalDonated');
    res.json({ success: true, rewards: user.giftCards, points: user.rewardPoints, tier: user.rewardTier, totalDonated: user.totalDonated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Reward tier info
router.get('/tiers', (req, res) => {
  res.json({ 
    success: true, 
    tiers: [
      { name: 'bronze', minDonation: 1, maxDonation: 499, color: '#cd7f32', perks: ['₹100 CrowdFund Gift Card', 'Thank you email', 'Backer badge'] },
      { name: 'silver', minDonation: 500, maxDonation: 1999, color: '#c0c0c0', perks: ['₹300 Amazon Gift Card', 'Priority support', 'Silver backer badge', 'Monthly newsletter'] },
      { name: 'gold', minDonation: 2000, maxDonation: 4999, color: '#ffd700', perks: ['₹750 Flipkart Gift Card', 'Exclusive updates', 'Gold backer badge', 'Merchandise discount'] },
      { name: 'platinum', minDonation: 5000, maxDonation: null, color: '#e5e4e2', perks: ['₹2000 Premium Voucher', 'VIP access', 'Platinum badge', 'Exclusive merch', 'Creator call'] }
    ]
  });
});

export default router;
