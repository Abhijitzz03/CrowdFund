import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, unique: true, sparse: true, lowercase: true },
  phone: { type: String, unique: true, sparse: true },
  password: { type: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  totalDonated: { type: Number, default: 0 },
  rewardPoints: { type: Number, default: 0 },
  rewardTier: { type: String, enum: ['bronze', 'silver', 'gold', 'platinum'], default: 'bronze' },
  giftCards: [{ 
    code: String, 
    type: String,
    value: Number,
    isUsed: { type: Boolean, default: false },
    issuedAt: { type: Date, default: Date.now }
  }],
  otp: { code: String, expiresAt: Date },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (this.password && this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  // Update reward tier based on total donated
  if (this.totalDonated >= 10000) this.rewardTier = 'platinum';
  else if (this.totalDonated >= 5000) this.rewardTier = 'gold';
  else if (this.totalDonated >= 1000) this.rewardTier = 'silver';
  else this.rewardTier = 'bronze';
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otp;
  return obj;
};

export default mongoose.model('User', userSchema);
