import mongoose from 'mongoose';

const rewardTierSchema = new mongoose.Schema({
  name: String,
  minAmount: Number,
  description: String,
  perks: [String],
  giftType: { type: String, enum: ['gift_card', 'merchandise', 'digital', 'experience'] }
});

const campaignSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  shortDescription: { type: String, maxlength: 200 },
  category: { 
    type: String, 
    enum: ['technology', 'arts', 'community', 'education', 'health', 'environment', 'sports', 'food', 'other'],
    required: true 
  },
  goalAmount: { type: Number, required: true, min: 1000 },
  raisedAmount: { type: Number, default: 0 },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  images: [String],
  coverImage: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed', 'paused'], default: 'pending' },
  adminNote: { type: String },
  endDate: { type: Date, required: true },
  rewardTiers: [rewardTierSchema],
  backers: { type: Number, default: 0 },
  updates: [{ 
    title: String, 
    content: String, 
    createdAt: { type: Date, default: Date.now } 
  }],
  tags: [String],
  featured: { type: Boolean, default: false }
}, { timestamps: true });

campaignSchema.virtual('percentFunded').get(function() {
  return Math.min((this.raisedAmount / this.goalAmount) * 100, 100).toFixed(1);
});

campaignSchema.virtual('daysLeft').get(function() {
  const now = new Date();
  const end = new Date(this.endDate);
  const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
});

campaignSchema.set('toJSON', { virtuals: true });
campaignSchema.set('toObject', { virtuals: true });

export default mongoose.model('Campaign', campaignSchema);