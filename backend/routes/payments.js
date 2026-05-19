import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Donation from '../models/Donation.js';
import Campaign from '../models/Campaign.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { generateGiftCardCode, getRewardTierForAmount, getGiftForTier, sendGiftCardEmail } from '../utils/helpers.js';

const router = express.Router();

// Initialize Razorpay (graceful fallback for demo)
let razorpay = null;
try {
  if (process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID.includes('xxxxxxxxxx')) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
} catch (e) {
  console.log('Razorpay not configured - using demo mode');
}

// Create payment order
router.post('/create-order', protect, async (req, res) => {
  try {
    const { amount, campaignId, message, isAnonymous } = req.body;
    if (!amount || amount < 1) return res.status(400).json({ success: false, message: 'Invalid amount' });
    
    const campaign = await Campaign.findById(campaignId);
    if (!campaign || campaign.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Campaign not found or not approved' });
    }

    // Demo mode (no Razorpay configured)
    if (!razorpay) {
      const demoOrderId = 'demo_order_' + Date.now();
      const donation = new Donation({
        donor: req.user._id,
        campaign: campaignId,
        amount,
        orderId: demoOrderId,
        paymentStatus: 'pending',
        message,
        isAnonymous
      });
      await donation.save();
      return res.json({ 
        success: true, 
        demo: true,
        orderId: demoOrderId,
        donationId: donation._id,
        amount,
        key: 'DEMO_KEY',
        message: 'Demo mode - payment simulation enabled'
      });
    }

    const order = await razorpay.orders.create({
      amount: amount * 100, // in paise
      currency: 'INR',
      receipt: `donation_${Date.now()}`,
    });

    const donation = new Donation({
      donor: req.user._id,
      campaign: campaignId,
      amount,
      orderId: order.id,
      paymentStatus: 'pending',
      message,
      isAnonymous
    });
    await donation.save();

    res.json({ 
      success: true, 
      orderId: order.id, 
      donationId: donation._id,
      amount,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Verify payment + issue gift card
router.post('/verify', protect, async (req, res) => {
  try {
    const { orderId, paymentId, signature, donationId, demo } = req.body;

    // Verify signature (skip in demo mode)
    if (!demo && razorpay) {
      const body = orderId + '|' + paymentId;
      const expectedSig = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');
      if (expectedSig !== signature) {
        return res.status(400).json({ success: false, message: 'Payment verification failed' });
      }
    }

    const donation = await Donation.findById(donationId).populate('campaign');
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });

    // Update donation
    donation.paymentId = paymentId || 'demo_pay_' + Date.now();
    donation.paymentStatus = 'completed';

    // Determine reward tier & issue gift card
    const tier = getRewardTierForAmount(donation.amount);
    const gift = getGiftForTier(tier);
    const giftCode = generateGiftCardCode('CF');
    
    donation.rewardTier = tier;
    donation.giftCardIssued = true;
    //donation.giftCardCode = giftCode;
    donation.giftCard = {
  code: giftCode,
  type: gift.type,
  value: gift.value,
  issuedAt: new Date()
  };
    await donation.save();

    // Update campaign raised amount
    await Campaign.findByIdAndUpdate(donation.campaign._id, {
      $inc: { raisedAmount: donation.amount, backers: 1 }
    });

    // Update user stats and add gift card
    // const user = await User.findById(req.user._id);
    // user.totalDonated += donation.amount;
    // user.rewardPoints += Math.floor(donation.amount / 10);
    // user.giftCards.push({
    //   code: giftCode,
    //   type: gift.type,
    //   value: gift.value,
    //   issuedAt: new Date()
    // });
    // await user.save();
    
//     const user = await User.findById(req.user._id);

// if (!user.giftCards) {
//   user.giftCards = [];
// }

// user.totalDonated =
//   (user.totalDonated || 0) + donation.amount;

// user.rewardPoints =
//   (user.rewardPoints || 0) + Math.floor(donation.amount / 10);

// user.giftCards.push({
//   code: giftCode,
//   type: gift.type || 'gift_card',
//   value: gift.value || 100,
//   isUsed: false,
//   issuedAt: new Date()
// });

// await user.save();

// console.log('Saved Gift Cards:', user.giftCards);



//     // Send gift card email
//     await sendGiftCardEmail(user.email, user.name, { 
//       code: giftCode, 
//       description: gift.description, 
//       tier 
//     });

//     res.json({ 
//       success: true, 
//       message: 'Payment verified! Gift card issued.',
//       giftCard: { code: giftCode, tier, description: gift.description, value: gift.value },
//       donation
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

const user = await User.findById(req.user._id);

if (!user) {
  return res.status(404).json({
    success: false,
    message: 'User not found'
  });
}

// Fix old corrupted data
if (
  !Array.isArray(user.giftCards) ||
  typeof user.giftCards[0] === 'string'
) {
  user.giftCards = [];
}

// Update stats
user.totalDonated =
  (user.totalDonated || 0) + donation.amount;

user.rewardPoints =
  (user.rewardPoints || 0) + Math.floor(donation.amount / 10);

// Add gift card
const newGiftCard = {
  code: giftCode,
  type: gift.type || 'gift_card',
  value: gift.value || 100,
  isUsed: false,
  issuedAt: new Date()
};

user.giftCards.push(newGiftCard);

// Save user
await user.save();

// Debug log
const updatedUser = await User.findById(req.user._id);

console.log('Updated User GiftCards:', updatedUser.giftCards);

// Send email safely
try {
  await sendGiftCardEmail(user.email, user.name, {
    code: giftCode,
    description: gift.description,
    tier
  });
} catch (emailErr) {
  console.log('Gift email failed:', emailErr.message);
}

res.json({
  success: true,
  message: 'Payment verified! Gift card issued.',
  giftCard: {
    code: giftCode,
    tier,
    description: gift.description,
    value: gift.value
  },
  donation
});
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// Demo payment (simulate payment for testing)
router.post('/demo-complete', protect, async (req, res) => {
  try {
    const { donationId } = req.body;
    return router.handle({ ...req, body: { ...req.body, demo: true, orderId: 'demo', paymentId: 'demo_pay_' + Date.now() } }, res, () => {});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
