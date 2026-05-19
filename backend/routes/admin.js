import express from 'express';
import Campaign from '../models/Campaign.js';
import User from '../models/User.js';
import Donation from '../models/Donation.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, adminOnly);

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [totalCampaigns, pendingCampaigns, totalUsers, totalDonations] = await Promise.all([
      Campaign.countDocuments(),
      Campaign.countDocuments({ status: 'pending' }),
      User.countDocuments({ role: 'user' }),
      Donation.aggregate([{ $match: { paymentStatus: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }])
    ]);

    const recentDonations = await Donation.find({ paymentStatus: 'completed' })
      .populate('donor', 'name email')
      .populate('campaign', 'title')
      .sort('-createdAt')
      .limit(10);

    const recentCampaigns = await Campaign.find()
      .populate('creator', 'name email')
      .sort('-createdAt')
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalCampaigns,
        pendingCampaigns,
        totalUsers,
        totalRaised: totalDonations[0]?.total || 0,
        approvedCampaigns: await Campaign.countDocuments({ status: 'approved' }),
        completedCampaigns: await Campaign.countDocuments({ status: 'completed' })
      },
      recentDonations,
      recentCampaigns
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all campaigns (admin)
router.get('/campaigns', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const campaigns = await Campaign.find(query)
      .populate('creator', 'name email')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Campaign.countDocuments(query);
    res.json({ success: true, campaigns, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Approve/Reject campaign
router.patch('/campaigns/:id/status', async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!['approved', 'rejected', 'paused', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const campaign = await Campaign.findByIdAndUpdate(
      req.params.id,
      { status, adminNote, ...(status === 'approved' ? { featured: req.body.featured || false } : {}) },
      { new: true }
    ).populate('creator', 'name email');
    
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, message: `Campaign ${status}`, campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Toggle featured
router.patch('/campaigns/:id/feature', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    campaign.featured = !campaign.featured;
    await campaign.save();
    res.json({ success: true, featured: campaign.featured });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort('-createdAt').select('-password -otp');
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Toggle user status
router.patch('/users/:id/status', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all donations
router.get('/donations', async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate('donor', 'name email')
      .populate('campaign', 'title')
      .sort('-createdAt')
      .limit(100);
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
