import express from 'express';
import User from '../models/User.js';
import { protect, generateToken } from '../middleware/auth.js';
import { generateOTP, sendOTPEmail } from '../utils/helpers.js';

const router = express.Router();

// Register with email/password
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password required' });
    }
    
    const existing = await User.findOne({ $or: [{ email }, ...(phone ? [{ phone }] : [])] });
    if (existing) return res.status(400).json({ success: false, message: 'User already exists' });

    const otp = generateOTP();
    const user = new User({ 
      name, email, password, phone,
      otp: { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) }
    });
    await user.save();
    await sendOTPEmail(email, otp, name);

    res.status(201).json({ 
      success: true, 
      message: 'Registration successful. Please verify OTP sent to your email.',
      userId: user._id
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Verify OTP after registration
router.post('/verify-otp', async (req, res) => {
  try {
    const { userId, otp, email } = req.body;
    const user = userId 
      ? await User.findById(userId) 
      : await User.findOne({ email });
    
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.otp?.code) return res.status(400).json({ success: false, message: 'No OTP requested' });
    if (user.otp.expiresAt < new Date()) return res.status(400).json({ success: false, message: 'OTP expired' });
    if (user.otp.code !== otp) return res.status(400).json({ success: false, message: 'Invalid OTP' });

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({ success: true, message: 'Account verified!', token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Login with email + password
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!user.isVerified) return res.status(401).json({ success: false, message: 'Please verify your account first' });
    
    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin login (separate)
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: 'admin' });
    if (!user) return res.status(401).json({ success: false, message: 'Admin not found' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Send OTP for login (phone/email)
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email required' });

    let user = await User.findOne({ email });
    if (!user) {
      // Auto-create unverified user for OTP login
      return res.status(404).json({ success: false, message: 'No account found. Please register first.' });
    }

    const otp = generateOTP();
    user.otp = { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
    await user.save();
    await sendOTPEmail(email, otp, user.name);

    res.json({ success: true, message: `OTP sent to ${email}`, userId: user._id });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// OTP Login (verify and get token)
router.post('/otp-login', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.otp?.code) return res.status(400).json({ success: false, message: 'No OTP requested' });
    if (user.otp.expiresAt < new Date()) return res.status(400).json({ success: false, message: 'OTP expired' });
    if (user.otp.code !== otp) return res.status(400).json({ success: false, message: 'Invalid OTP' });

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get current user
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

// Seed admin (only in dev)
router.post('/seed-admin', async (req, res) => {
  try {
    const exists = await User.findOne({ role: 'admin' });
    if (exists) return res.json({ success: true, message: 'Admin already exists', email: exists.email });

    const admin = new User({
      name: 'Admin',
      email: 'admin@crowdfund.com',
      password: 'Admin@123',
      role: 'admin',
      isVerified: true
    });
    await admin.save();
    res.json({ success: true, message: 'Admin created', email: 'admin@crowdfund.com', password: 'Admin@123' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
