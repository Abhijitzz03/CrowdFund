import express from 'express';
import Donation from '../models/Donation.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get user's donation history
router.get('/my', protect, async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user._id, paymentStatus: 'completed' })
      .populate('campaign', 'title coverImage status')
      .sort('-createdAt');
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get donations for a campaign
router.get('/campaign/:id', async (req, res) => {
  try {
    const donations = await Donation.find({ campaign: req.params.id, paymentStatus: 'completed', isAnonymous: false })
      .populate('donor', 'name avatar')
      .sort('-createdAt')
      .limit(20);
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
