import express from 'express';
import Campaign from '../models/Campaign.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all approved campaigns (public)
router.get('/', async (req, res) => {
  try {
    const { category, search, sort = '-createdAt', page = 1, limit = 12 } = req.query;
    const query = { status: 'approved' };
    if (category && category !== 'all') query.category = category;
    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];

    const total = await Campaign.countDocuments(query);
    const campaigns = await Campaign.find(query)
      .populate('creator', 'name avatar')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({ success: true, campaigns, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get featured campaigns
router.get('/featured', async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: 'approved', featured: true })
      .populate('creator', 'name avatar')
      .sort('-createdAt')
      .limit(6);
    res.json({ success: true, campaigns });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get single campaign
router.get('/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('creator', 'name avatar email');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create campaign (user must be logged in)
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, shortDescription, category, goalAmount, endDate, rewardTiers, tags, coverImage } = req.body;
    
    const campaign = new Campaign({
      title, description, shortDescription, category, 
      goalAmount, endDate, tags, coverImage,
      rewardTiers: rewardTiers || [],
      creator: req.user._id,
      status: 'pending'
    });
    await campaign.save();
    res.status(201).json({ success: true, message: 'Campaign submitted for approval', campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update campaign (creator only)
router.put('/:id', protect, async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    const updated = await Campaign.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, campaign: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get user's own campaigns
router.get('/user/my', protect, async (req, res) => {
  try {
    const campaigns = await Campaign.find({ creator: req.user._id }).sort('-createdAt');
    res.json({ success: true, campaigns });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
