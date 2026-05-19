import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  amount: { type: Number, required: true, min: 1 },
  currency: { type: String, default: 'INR' },
  paymentId: { type: String },
  orderId: { type: String },
  paymentStatus: { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
  paymentMethod: { type: String, default: 'razorpay' },
  rewardTier: { type: String },
  giftCardIssued: { type: Boolean, default: false },
  //giftCardCode: { type: String },
  giftCard: {
  code: { type: String },
  type: { type: String },
  value: { type: Number },
  issuedAt: { type: Date, default: Date.now }
 },
  message: { type: String },
  isAnonymous: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Donation', donationSchema);
